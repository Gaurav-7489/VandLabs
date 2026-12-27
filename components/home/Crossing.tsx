"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { follow } from "@/lib/follow";
import { detectWebGL } from "@/lib/hooks";
import { clamp, ease, mix, span } from "@/lib/scene";
import type { Paper } from "@/components/paper/paper";
import styles from "./Divisions.module.css";

type Point = [number, number];
/** A smooth line through points. */
const line = (p: Point[]) =>
  p.slice(1).reduce((d, b, i) => {
    const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b, k = 0.24;
    return `${d}C${(a[0] + (b[0] - z[0]) * k).toFixed(1)} ${(a[1] + (b[1] - z[1]) * k).toFixed(1)} ${(b[0] - (c[0] - a[0]) * k).toFixed(1)} ${(b[1] - (c[1] - a[1]) * k).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }, `M${p[0][0]} ${p[0][1]}`);

/**
 * What one side makes goes over to the other: a paper plane leaves the screen in the first picture, takes a
 * turn in the air and lands in the crown of the tree in the second, which lights up from there. The pictures
 * are the elements with data-from="x y" and data-to="x y" (shares of their own size). The scroll gives the
 * pace, but a flight is never shorter than a few seconds. The state is on the element: --lit, data-landed.
 */
export function Crossing({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const light = useRef<SVGPathElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, way = path.current, pulse = light.current, cv = canvas.current;
    const from = el?.querySelector<HTMLElement>("[data-from]"), to = el?.querySelector<HTMLElement>("[data-to]");
    if (!el || !way || !pulse || !cv || !from || !to) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const night = () => !document.documentElement.classList.contains("light");
    let paper: Paper | null = null, kit: typeof import("@/components/paper/paper") | null = null, off = false, asked = false;
    let long = 1, size = 200, raf = 0, last = 0, at = still ? 1 : -1, lit = still ? 1 : 0, seen = false, dirty = true, start = 0, land = 1;

    const measure = () => {
      const o = el.getBoundingClientRect(), w = o.width, h = o.height, wide = window.innerWidth >= 768;
      if (!w || !h) return;
      const place = (n: HTMLElement, s: string): Point => {
        const r = n.getBoundingClientRect(), [x, y] = s.split(" ").map(Number);
        return [r.left - o.left + r.width * x, r.top - o.top + r.height * y];
      };
      const a = place(from, from.dataset.from!), b = place(to, to.dataset.to!), points: Point[] = [a];
      if (wide) {
        const tall = from.getBoundingClientRect().height, x = mix(a[0], b[0], 0.5), y = a[1] - tall * 0.2, r = tall * 0.13;
        points.push([mix(a[0], x, 0.62), y + r * 1.35], [x, y + r], [x + r, y], [x, y - r], [x - r, y], [x + r * 0.35, y + r * 0.86], [mix(x, b[0], 0.55), b[1] - tall * 0.16], b);
      } else {
        const d = b[1] - a[1];
        points.push([w * 0.76, a[1] - 34], [w * 0.955, a[1] + d * 0.16], [w * 0.975, a[1] + d * 0.4], [w * 0.95, a[1] + d * 0.62], [w * 0.68, a[1] + d * 0.8], b);
      }
      way.ownerSVGElement!.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const d = line(points);
      way.setAttribute("d", d);
      pulse.setAttribute("d", d);
      long = way.getTotalLength();
      way.style.strokeDasharray = `${long} ${long}`;
      // from where it stands low in the window to where the tree has come up to the middle
      start = a[1] - window.innerHeight * 0.88;
      land = Math.max(start + window.innerHeight * (wide ? 0.5 : 0.8), b[1] - window.innerHeight * 0.56);
      size = wide ? clamp(w * 0.15, 150, 250) : 128;
      cv.style.width = cv.style.height = `${size}px`;
      paper?.size(size, size);
      dirty = true;
      wake();
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, goal = still ? 1 : span(-el.getBoundingClientRect().top, start, land);
      last = now;
      at = at < 0 ? goal : follow(at, goal, dt, 4, 0.36);
      if (Math.abs(goal - at) < 0.0004) at = goal;
      const landed = at > 0.985, was = lit;
      lit = still ? 1 : landed ? Math.min(1, lit + dt / 1.5) : Math.max(0, lit - dt / 0.6);
      if (lit !== was || dirty) el.style.setProperty("--lit", ease(lit).toFixed(4));
      if (el.dataset.landed !== String(landed)) el.dataset.landed = String(landed);
      const t = ease(at), p = way.getPointAtLength(t * long);
      way.style.strokeDashoffset = `${(long * (1 - t)).toFixed(1)}`;
      const flies = !still && at > 0.002 && at < 0.999;
      cv.style.visibility = flies ? "visible" : "hidden";
      if (flies) {
        // out of the screen it grows, into the light it goes small
        const big = Math.min(1, span(at, 0, 0.16) * 1.02) * (1 - 0.88 * ease(span(at, 0.86, 1)));
        cv.style.transform = `translate(${(p.x - size / 2).toFixed(1)}px,${(p.y - size / 2).toFixed(1)}px) scale(${Math.max(0.02, ease(big)).toFixed(3)})`;
        cv.style.opacity = String(1 - span(at, 0.95, 0.999));
        if (paper && kit) {
          const V = kit.THREE.Vector3, e = size * 0.12, len = t * long;
          const q = way.getPointAtLength(Math.min(long, len + e)), o = way.getPointAtLength(Math.max(0, len - e));
          const q2 = way.getPointAtLength(Math.min(long, len + e * 2.4)), o2 = way.getPointAtLength(Math.max(0, len - e * 2.4));
          const tx = q.x - o.x, ty = q.y - o.y, ax = q2.x - p.x, ay = q2.y - p.y, bx = p.x - o2.x, by = p.y - o2.y;
          const turn = (Math.atan2(ax * by - ay * bx, ax * bx + ay * by) || 0) * 1.4, n = new V(-ty, -tx, 0).normalize();
          kit.aim(paper, new V(tx, -ty, Math.hypot(tx, ty) * 0.24), new V(0, 0.6, 1), n.multiplyScalar(-turn));
          paper.draw();
        }
      }
      dirty = false;
      if (seen && (at !== goal || (landed ? lit < 1 : lit > 0))) raf = requestAnimationFrame(frame);
    };
    function wake() { if (!raf && seen) { last = 0; raf = requestAnimationFrame(frame); } }

    const load = () => {
      asked = true;
      if (still || !detectWebGL()) return;
      import("@/components/paper/paper").then((k) => {
        if (off) return;
        const p = k.makePaper(cv, night());
        if (!p) return;
        kit = k;
        paper = p;
        cv.parentElement!.dataset.state = "drawn";
        p.alone();
        p.fold({ corners: 1, sides: 1, keel: 1, wings: 1 });
        p.pose({ scale: 1.02 });
        p.size(size, size);
        dirty = true;
        wake();
      }).catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !asked) load(); wake(); }, { rootMargin: "40% 0px" });
    io.observe(el);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const theme = new MutationObserver(() => { paper?.theme(night()); measure(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", wake, { passive: true });
    return () => { off = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); theme.disconnect(); window.removeEventListener("scroll", wake); paper?.free(); };
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
      <div className={styles.air} data-state="waiting" aria-hidden>
        <svg preserveAspectRatio="none">
          <path ref={path} />
          <path ref={light} className={styles.signal} pathLength={1} />
        </svg>
        <canvas ref={canvas} />
      </div>
    </div>
  );
}
