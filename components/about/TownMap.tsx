"use client";

import { useEffect, useRef } from "react";
import { SplitHeading } from "@/components/motion";
import { MAP_DATA } from "@/lib/map";
import { onWay, span } from "@/lib/scene";
import styles from "./TownMap.module.css";

type Data = { roads: number[][][]; water: number[][]; creeks: number[][]; limits: number[]; buildings: number[][] };
/** motorway, main road, collector, local street, rail: drawn width in metres */
const WIDTH = [34, 22, 15, 8, 6];

/**
 * Newark from real data, drawn flat: it spreads from the middle of the city as it is scrolled up, and
 * the city limits close around it. No pin: the street address is not published.
 */
export function TownMap() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!, g = cv.getContext("2d")!;
    let data: Data | null = null, off = false, k = 0, w = 0, h = 0, wide = true, limits = new Path2D(), long = 1;
    const plan = document.createElement("canvas"), p = plan.getContext("2d")!;
    // the city limits are 5.6 by 8 km, with their middle a little south-west of the center: all of them fit
    const place = () => { const s = wide ? Math.min((h * 0.84) / 7964, (w * 0.5) / 5642) : Math.min((w * 0.92) / 5642, (h * 0.56) / 7964); return { s, x: w * (wide ? 0.7 : 0.5) + 547 * s, y: h * (wide ? 0.5 : 0.345) - 512 * s }; };
    /** goes along a packed line: steps of two metres, north up */
    const trace = (q: Path2D | CanvasRenderingContext2D, raw: number[], from = 0) => {
      const { s, x, y } = place();
      let a = 0, b = 0, l = 0;
      for (let i = from; i < raw.length; i += 2) {
        a += raw[i];
        b += raw[i + 1];
        if (i === from) q.moveTo(x + a * 2 * s, y - b * 2 * s);
        else { q.lineTo(x + a * 2 * s, y - b * 2 * s); l += Math.hypot(raw[i], raw[i + 1]) * 2 * s; }
      }
      return l;
    };
    const lay = () => {
      if (!data || !w) return;
      const d = Math.min(window.devicePixelRatio || 1, 2), css = getComputedStyle(el), { s } = place(), color = (n: string) => css.getPropertyValue(n).trim();
      [cv, plan].forEach((c) => { c.width = w * d; c.height = h * d; });
      p.setTransform(d, 0, 0, d, 0, 0);
      p.lineCap = p.lineJoin = "round";
      p.fillStyle = color("--water");
      p.strokeStyle = color("--water");
      p.beginPath();
      data.water.forEach((r) => trace(p, r));
      p.fill("evenodd");
      p.lineWidth = Math.max(1, 14 * s);
      p.beginPath();
      data.creeks.forEach((r) => trace(p, r));
      p.stroke();
      p.fillStyle = color("--house");
      p.beginPath();
      data.buildings.forEach((r) => trace(p, r, 1));
      p.fill();
      p.strokeStyle = color("--road");
      [4, 3, 2, 1, 0].forEach((c) => {
        p.globalAlpha = [1, 0.95, 0.75, 0.42, 0.5][c];
        p.lineWidth = Math.max(c < 2 ? 1.4 : 0.7, WIDTH[c] * s);
        p.setLineDash(c === 4 ? [6, 4] : []);
        p.beginPath();
        data!.roads[c].forEach((r) => trace(p, r));
        p.stroke();
      });
      p.globalAlpha = 1;
      p.setLineDash([]);
      limits = new Path2D();
      long = trace(limits, data.limits);
      draw();
    };
    const draw = () => {
      if (!data) return;
      const d = plan.width / Math.max(1, w), { x, y } = place(), R = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * k * 1.04;
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      if (R > 0.5) {
        g.save();
        g.beginPath();
        g.arc(x, y, R, 0, Math.PI * 2);
        g.clip();
        g.drawImage(plan, 0, 0, w, h);
        g.restore();
      }
      g.strokeStyle = getComputedStyle(el).getPropertyValue("--color-accent").trim();
      g.lineWidth = wide ? 3 : 2.5;
      g.lineJoin = "round";
      const drawn = span(k, 0.35, 1);
      g.setLineDash([long * drawn, long]);
      if (drawn > 0) g.stroke(limits);
      g.setLineDash([]);
    };
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; wide = w > h; lay(); };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      fetch(MAP_DATA).then((r) => r.json()).then((j: Data) => { if (!off) { data = j; size(); } }).catch(() => {});
    }, { rootMargin: "120% 0px" });
    io.observe(el);
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const theme = new MutationObserver(lay);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const stop = onWay([el], (_, at) => { const n = span(at, 0.08, 0.52); if (Math.abs(n - k) > 0.0005) { k = n; draw(); } });
    return () => { off = true; stop(); io.disconnect(); ro.disconnect(); theme.disconnect(); };
  }, []);

  return (
    <section ref={root} id="newark" data-ambient="0" aria-labelledby="town-title" className={styles.town}>
      <canvas ref={canvas} role="img" aria-label="Map of Newark, Delaware, with its streets, water and buildings. The city limits are drawn in red." />
      <div className={`container-x ${styles.words}`}>
        <SplitHeading as="h2" id="town-title" className="t-display max-w-[9ch]" text="Newark," accent="Delaware." />
        <p className="t-lead">This is where we work from. Projects start with a conversation, and that works from anywhere.</p>
      </div>
      <p className={styles.credit}>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>, Overture Maps</p>
    </section>
  );
}
