"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { follow } from "@/lib/follow";
import { detectWebGL } from "@/lib/hooks";
import { clamp, span } from "@/lib/scene";
import type { Paper } from "./paper";
import styles from "./Flight.module.css";

type Point = [number, number];
/** A smooth line through points. */
const line = (p: Point[]) =>
  p.slice(1).reduce((d, b, i) => {
    const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b, k = 0.19;
    return `${d}C${(a[0] + (b[0] - z[0]) * k).toFixed(1)} ${(a[1] + (b[1] - z[1]) * k).toFixed(1)} ${(b[0] - (c[0] - a[0]) * k).toFixed(1)} ${(b[1] - (c[1] - a[1]) * k).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }, `M${p[0][0]} ${p[0][1]}`);

/**
 * A paper plane that flies down the page while it is scrolled, behind the pictures and the words, and
 * leaves a red line. It passes every element with data-stop="x y" (as shares of that element's own size).
 */
export function Flight({ children, from = [0.9, 0], to = [0.5, 1] }: { children: ReactNode; from?: Point; to?: Point }) {
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, way = path.current, cv = canvas.current;
    if (!el || !way || !cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const night = () => !document.documentElement.classList.contains("light");
    const N = 500;
    let paper: Paper | null = null, kit: typeof import("./paper") | null = null, off = false, asked = false;
    let xs = new Float32Array(N + 1), ys = xs, low = xs, long = 1, size = 200, raf = 0, at = -1, last = 0, seen = false, drawn = -2, dirty = true;

    const measure = () => {
      const o = el.getBoundingClientRect(), w = o.width, h = o.height, wide = window.innerWidth >= 768;
      if (!w || !h) return;
      const stops = Array.from(el.querySelectorAll<HTMLElement>("[data-stop]")).map((n): Point => {
        const r = n.getBoundingClientRect(), [x, y] = (wide ? n.dataset.stop! : n.dataset.stopSmall ?? n.dataset.stop!).split(" ").map(Number);
        return [r.left - o.left + r.width * x, r.top - o.top + r.height * y];
      }).sort((a, b) => a[1] - b[1]);
      way.ownerSVGElement!.setAttribute("viewBox", `0 0 ${w} ${h}`);
      way.setAttribute("d", line([[w * from[0], h * from[1]], ...stops, [w * to[0], h * to[1]]]));
      long = way.getTotalLength();
      way.style.strokeDasharray = `${long} ${long}`;
      xs = new Float32Array(N + 1); ys = new Float32Array(N + 1); low = new Float32Array(N + 1);
      for (let i = 0, deep = -1e9; i <= N; i++) {
        const p = way.getPointAtLength((i / N) * long);
        xs[i] = p.x; ys[i] = p.y;
        low[i] = deep = Math.max(deep, p.y);
      }
      size = wide ? clamp(w * 0.17, 150, 270) : 120;
      cv.style.width = cv.style.height = `${size}px`;
      paper?.size(size, size);
      dirty = true;
      wake();
    };
    /* the place on the way that is a little below the middle of the screen */
    const target = () => {
      const y = window.innerHeight * 0.6 - el.getBoundingClientRect().top;
      let a = 0, b = N;
      while (b - a > 1) { const m = (a + b) >> 1; if (low[m] < y) a = m; else b = m; }
      return clamp((a + clamp((y - low[a]) / Math.max(1, low[b] - low[a]))) / N);
    };
    const pick = (a: Float32Array, t: number) => { const i = Math.min(N - 1, Math.floor(clamp(t) * N)), k = clamp(t) * N - i; return a[i] + (a[i + 1] - a[i]) * k; };
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, goal = target();
      last = now;
      at = at < 0 ? goal : follow(at, goal, dt, 4.5, 0.12);
      if (dirty || Math.abs(at - drawn) > 0.00005) {
        dirty = false;
        drawn = at;
        const x = pick(xs, at), y = pick(ys, at), e = 0.012, tx = pick(xs, at + e) - pick(xs, at - e), ty = pick(ys, at + e) - pick(ys, at - e);
        way.style.strokeDashoffset = `${(long * (1 - Math.max(0, at)) + size * 0.2).toFixed(1)}`;
        cv.style.transform = `translate(${(x - size / 2).toFixed(1)}px,${(y - size / 2).toFixed(1)}px)`;
        cv.style.opacity = String(span(at, 0, 0.012) * (1 - span(at, 0.985, 1)));
        if (paper && kit) {
          const V = kit.THREE.Vector3, f = 2.4 * e, ax = pick(xs, at + f) - x, ay = pick(ys, at + f) - y, bx = x - pick(xs, at - f), by = y - pick(ys, at - f);
          const turn = (Math.atan2(ax * by - ay * bx, ax * bx + ay * by) || 0) * 1.5; // to which side it is about to turn
          const n = new V(-ty, -tx, 0).normalize();
          kit.aim(paper, new V(tx, -ty, Math.hypot(tx, ty) * 0.22), new V(0, 0.55, 1), n.multiplyScalar(-turn));
          paper.draw();
        }
      }
      if (seen && (Math.abs(goal - at) > 0.00008 || dirty)) raf = requestAnimationFrame(frame);
    };
    function wake() { if (!raf && seen) { last = 0; raf = requestAnimationFrame(frame); } }

    const load = () => {
      asked = true;
      if (detectWebGL()) import("./paper").then((k) => {
        if (off) return;
        const p = k.makePaper(cv, night());
        if (!p) return;
        kit = k;
        paper = p;
        p.alone();
        p.fold({ corners: 1, sides: 1, keel: 1, wings: 1 });
        p.pose({ scale: 1.02 });
        p.size(size, size);
        dirty = true;
        wake();
      }).catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !asked) load(); wake(); }, { rootMargin: "50% 0px" });
    io.observe(el);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const theme = new MutationObserver(() => { paper?.theme(night()); dirty = true; wake(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", wake, { passive: true });
    return () => { off = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); theme.disconnect(); window.removeEventListener("scroll", wake); paper?.free(); };
  }, [from, to]);

  return (
    <div ref={root} className={styles.flight}>
      <div className={styles.air} aria-hidden>
        <svg preserveAspectRatio="none"><path ref={path} /></svg>
        <canvas ref={canvas} />
      </div>
      {children}
    </div>
  );
}
