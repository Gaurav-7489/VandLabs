"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { clamp, mix, playScene, span } from "@/lib/scene";
import styles from "./GatherPapers.module.css";

/* The papers of the client's own site: file, size, width on the pile, and where each one starts, as a share of
   the section's width and height, then its turn in depth and on the table. */
const PAPERS = [
  { src: "folder", w: 930, h: 717, on: 1.26, from: [0.96, 0.9], turn: [38, -20, 34] },
  { src: "certificate", w: 840, h: 594, on: 1.16, from: [0.64, 0.36], turn: [-30, 34, -26] },
  { src: "letter", w: 630, h: 891, on: 0.82, from: [0.5, 1.02], turn: [44, 18, 48] },
  { src: "declaration", w: 630, h: 891, on: 0.82, from: [1, 0.5], turn: [-24, -38, -52] },
  { src: "envelope", w: 720, h: 465, on: 0.94, from: [0.98, 0.2], turn: [30, 40, 22] },
  { src: "form", w: 630, h: 891, on: 0.82, from: [0.7, 1], turn: [-40, 22, -38] },
  { src: "note", w: 510, h: 510, on: 0.6, from: [0.8, 0.27], turn: [26, -44, 64] },
  { src: "card", w: 690, h: 435, on: 0.72, from: [0.57, 0.5], turn: [-32, 40, -30] },
  { src: "checklist", w: 630, h: 891, on: 0.82, from: [0.86, 0.72], turn: [36, 30, 28] },
  { src: "passport", w: 510, h: 729, on: 0.56, from: [0.62, 0.74], turn: [-26, -34, -20] },
] as const;

/** Where each paper lies on the finished pile: across, along (share of a sheet's width) and turned a little. */
const REST = [[0.02, 0.05, 0], [0.03, -0.02, 0], [-0.02, 0, 0.6], [0.02, 0.01, -0.8], [0.03, 0.2, 0], [-0.01, 0, 0.4], [0.16, -0.24, 2], [0.06, 0.26, -1], [0, 0.01, -0.3], [-0.05, 0.08, 7]];

/** Loose papers from all over the page fall into one pile, in order, and the last one is ticked off. */
export function GatherPapers() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const section = el?.closest("article");
    const spot = el?.querySelector<HTMLElement>("[data-spot]");
    const tick = el?.querySelector<HTMLElement>("[data-tick]");
    if (!el || !section || !spot || !tick) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const papers = Array.from(el.querySelectorAll<HTMLElement>("[data-paper]"));
    let w = 1, h = 1, vh = 1, sx = 0, sy = 0, unit = 1, p = 0, clock = 0;
    let near = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    const look = (e: PointerEvent) => { near = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 }; };
    if (window.matchMedia("(hover: hover)").matches) window.addEventListener("pointermove", look, { passive: true });
    const stop = playScene({
      track: el,
      view: el,
      measure: (width, height) => {
        w = width;
        h = height;
        vh = window.innerHeight;
        const a = el.getBoundingClientRect(), b = spot.getBoundingClientRect();
        unit = Math.min(b.width * 0.62, b.height * 0.56);
        sx = b.left - a.left + b.width / 2;
        sy = b.top - a.top + b.height / 2;
        papers.forEach((n, i) => {
          n.style.width = `${unit * PAPERS[i].on}px`;
          n.style.fontSize = `${unit / 25}px`;
        });
        tick.style.fontSize = `${unit / 25}px`;
      },
      draw: (_, dt) => {
        clock += dt;
        // all together when the pile reaches the middle of the screen
        const middle = el.getBoundingClientRect().top + sy;
        const target = still ? 1 : clamp((vh * 1.16 - middle) / (vh * 0.6));
        p = dt ? p + (target - p) * (1 - Math.exp(-dt * 5)) : target;
        lean.x += (near.x - lean.x) * Math.min(1, dt * 3);
        lean.y += (near.y - lean.y) * Math.min(1, dt * 3);
        const settle = span(p, 0.78, 1);
        const tilt = 57 - lean.y * 12, spin = -34 + lean.x * 16;
        papers.forEach((n, i) => {
          const a = PAPERS[i], r = REST[i];
          const t = span(p, i * 0.045, i * 0.045 + 0.52);
          const loose = 1 - t;
          const x = mix(a.from[0] * w - sx, 0, t), y = mix(a.from[1] * h - sy, 0, t) - Math.sin(t * Math.PI) * unit * 0.5;
          const bob = Math.sin(clock * 0.7 + i * 1.9) * 10 * loose;
          const z = (i - 4.5) * unit * mix(0.13, 0.052, settle);
          const tx = r[0] * unit * t, ty = r[1] * unit * t;
          n.style.transform =
            `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(y + bob).toFixed(1)}px,${(loose * (i % 3) * 90).toFixed(1)}px)` +
            ` rotateX(${mix(a.turn[0], tilt, t).toFixed(2)}deg) rotateY(${(a.turn[1] * loose + Math.sin(clock * 0.5 + i) * 6 * loose).toFixed(2)}deg)` +
            ` rotateZ(${mix(a.turn[2], spin + r[2], t).toFixed(2)}deg) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,${(z * t).toFixed(1)}px)`;
          n.style.setProperty("--lift", String(t < 1 ? 1 : 0.4));
        });
        const done = span(p, 0.93, 1);
        tick.style.opacity = String(clamp(done * 3));
        tick.style.transform = `translate(-50%,-50%) translate3d(${(unit * 0.02).toFixed(1)}px,${(unit * (-0.44 - (1 - done) * 0.5)).toFixed(1)}px,${(unit * 0.4).toFixed(1)}px) scale(${(0.6 + 0.4 * done).toFixed(3)})`;
      },
    });
    return () => {
      stop();
      window.removeEventListener("pointermove", look);
    };
  }, []);

  return (
    <div ref={root} className={styles.air} aria-hidden>
      <div data-spot className={styles.spot} />
      <div className={styles.world}>
        {PAPERS.map((p) => (
          <div key={p.src} data-paper className={styles.paper} data-kind={p.src}>
            <Image src={`/images/work/simplyes-papers/${p.src}.webp`} alt="" width={p.w} height={p.h} sizes="(min-width: 1024px) 30vw, 60vw" loading="lazy" draggable={false} />
          </div>
        ))}
        <div data-tick className={styles.tick}>
          <svg viewBox="0 0 24 24"><path d="M5.5 12.5l4.3 4.3L18.5 8" /></svg>
        </div>
      </div>
    </div>
  );
}
