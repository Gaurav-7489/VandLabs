"use client";

import { useEffect, useRef } from "react";
import type { Paper } from "@/components/paper/paper";
import { detectWebGL } from "@/lib/hooks";
import { clamp, mix } from "@/lib/scene";
import styles from "./Lost.module.css";

const TAU = Math.PI * 2;

/** A paper plane that looks for the page. It goes where the pointer is, circles the link that is chosen, and wanders when nobody leads it. */
export function LostPlane() {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = root.current!, room = box.parentElement!, cv = canvas.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const night = () => !document.documentElement.classList.contains("light");
    let paper: Paper | null = null, kit: typeof import("@/components/paper/paper") | null = null, off = false, raf = 0, last = 0, clock = 0, led = 0, seen = true;
    let w = 1, h = 1, size = 180, bend = 0;
    const at = { x: 0, y: 0, a: 0.2 }, goal = { x: 0, y: 0 }, trail: [number, number][] = [];
    const measure = () => { w = box.clientWidth; h = box.clientHeight; size = clamp(w * 0.15, 110, 210); cv.style.width = cv.style.height = `${size}px`; paper?.size(size, size); };
    const lead = (x: number, y: number) => { const r = box.getBoundingClientRect(); goal.x = clamp(x - r.left, 40, w - 40); goal.y = clamp(y - r.top, 60, h - 40); led = clock + 3.5; };
    const move = (e: PointerEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (a) { const r = a.getBoundingClientRect(); lead(r.left + r.width / 2, r.top + r.height / 2); } else lead(e.clientX, e.clientY);
    };
    const focus = (e: FocusEvent) => { const r = (e.target as Element).getBoundingClientRect(); lead(r.left + r.width / 2, r.top + r.height / 2); led += 6; };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      clock += dt;
      if (clock > led) { goal.x = w * (0.55 + 0.4 * Math.cos(clock * 0.45)); goal.y = h * (0.42 + 0.3 * Math.sin(clock * 0.9)); }
      const dx = goal.x - at.x, dy = goal.y - at.y, far = Math.hypot(dx, dy);
      let miss = Math.atan2(dy, dx) - at.a;
      miss -= TAU * Math.round(miss / TAU);
      // it can only turn so fast: that makes the loops, also the ones around its goal
      const rate = clamp(miss * 3.2, -2.5, 2.5);
      bend += (rate - bend) * Math.min(1, dt * 5);
      at.a += bend * dt;
      const v = mix(w * 0.17 + 90, w * 0.42 + 120, clamp(far / (w * 0.7)));
      at.x += Math.cos(at.a) * v * dt;
      at.y += Math.sin(at.a) * v * dt;
      const tail: [number, number] = [at.x - Math.cos(at.a) * size * 0.24, at.y - Math.sin(at.a) * size * 0.24], p = trail[trail.length - 1];
      if (!p || Math.hypot(p[0] - tail[0], p[1] - tail[1]) > 9) trail.push(tail);
      if (trail.length > (w < 768 ? 46 : 95)) trail.shift();
      line.current!.setAttribute("d", `M${[...trail, tail].map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L")}`);
      cv.style.transform = `translate(${(at.x - size / 2).toFixed(1)}px,${(at.y - size / 2).toFixed(1)}px)`;
      if (paper && kit) {
        const V = kit.THREE.Vector3, c = Math.cos(at.a), s = Math.sin(at.a);
        kit.aim(paper, new V(c, -s, 0.22), new V(0, 0.55, 1), new V(s, c, 0).multiplyScalar(-bend * 0.42));
        paper.draw();
      }
      if (seen) raf = requestAnimationFrame(frame);
    };
    measure();
    at.x = -size;
    at.y = h * 0.3;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && paper) { last = 0; raf = requestAnimationFrame(frame); } });
    io.observe(box);
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const theme = new MutationObserver(() => paper?.theme(night()));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    room.addEventListener("pointermove", move, { passive: true });
    room.addEventListener("pointerdown", move, { passive: true });
    room.addEventListener("focusin", focus);
    if (detectWebGL()) import("@/components/paper/paper").then((k) => {
      if (off) return;
      const p = k.makePaper(cv, night());
      if (!p) return;
      kit = k;
      paper = p;
      p.alone();
      p.fold({ corners: 1, sides: 1, keel: 1, wings: 1 });
      p.pose({ scale: 1.02 });
      p.size(size, size);
      raf = requestAnimationFrame(frame);
    }).catch(() => {});
    return () => {
      off = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      theme.disconnect();
      room.removeEventListener("pointermove", move);
      room.removeEventListener("pointerdown", move);
      room.removeEventListener("focusin", focus);
      paper?.free();
    };
  }, []);

  return (
    <div ref={root} className={styles.air} aria-hidden>
      <svg><path ref={line} /></svg>
      <canvas ref={canvas} />
    </div>
  );
}
