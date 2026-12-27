"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { SplitHeading } from "@/components/motion";
import { onWay, span } from "@/lib/scene";
import styles from "./Working.module.css";

/** the outline of a cogwheel */
function cog(r: number, teeth: number) {
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, s = (Math.PI * 2) / teeth, p = (f: number, k: number) => `${(Math.cos(a + s * f) * (r + k)).toFixed(2)} ${(Math.sin(a + s * f) * (r + k)).toFixed(2)}`;
    d += `${i ? "L" : "M"}${p(-0.29, -9)}L${p(-0.15, 9)}L${p(0.15, 9)}L${p(0.29, -9)}`;
  }
  return `${d}Z`;
}
/* wheels that fit into each other: place, radius, teeth, and how far each is turned to meet the one before */
const T = 12;
const WHEELS = [{ teeth: 20, x: 96, y: 168 }, { teeth: 13, a: -0.66 }, { teeth: 9, a: 0.78 }].reduce<{ x: number; y: number; r: number; teeth: number; turn: number; way: number }[]>((out, w) => {
  const r = (w.teeth * T) / Math.PI, last = out[out.length - 1];
  if (!last) return [{ x: w.x!, y: w.y!, r, teeth: w.teeth, turn: 0, way: 1 }];
  const x = last.x + Math.cos(w.a!) * (last.r + r + 1), y = last.y + Math.sin(w.a!) * (last.r + r + 1);
  // a tooth of this one has to meet a gap of the last one
  const meet = ((w.a! - last.turn) * last.teeth) / w.teeth, turn = w.a! + Math.PI + meet + Math.PI / w.teeth;
  return [...out, { x, y, r, teeth: w.teeth, turn, way: (-last.way * last.teeth) / w.teeth }];
}, []);
const TILES = [5, 6, 9, 10, 4, 1, 2, 7, 8, 13, 14, 11, 0, 3, 12, 15];

const DRAWN = [
  /* aim first: rings, and one line that ends in the middle */
  <svg key="aim" viewBox="0 0 360 280" aria-hidden>
    {[112, 74, 36].map((r) => <circle key={r} cx={232} cy={140} r={r} />)}
    <line x1={8} y1={140} x2={232} y2={140} pathLength={1} className={styles.shot} />
    <circle cx={232} cy={140} r={13} className={styles.hit} />
  </svg>,
  /* wheels that turn each other */
  <svg key="wheels" viewBox="0 0 360 280" aria-hidden>
    {WHEELS.map((w, i) => (
      <g key={i} transform={`translate(${w.x.toFixed(1)} ${w.y.toFixed(1)})`}>
        <g className={styles.wheel} style={{ "--turn": `${((w.turn * 180) / Math.PI).toFixed(2)}deg`, "--way": w.way.toFixed(4) } as CSSProperties}>
          <path d={cog(w.r, w.teeth)} data-red={i === 2 ? "" : undefined} />
          <circle r={i === 2 ? 9 : w.r * 0.32} data-hole={i === 2 ? "" : undefined} />
        </g>
      </g>
    ))}
  </svg>,
  /* one tile, then room for many */
  <svg key="tiles" viewBox="0 0 360 280" aria-hidden>
    {TILES.map((n, i) => <rect key={n} x={62 + (n % 4) * 62} y={18 + Math.floor(n / 4) * 62} width={52} height={52} className={styles.tile} data-red={i ? undefined : ""} style={{ "--n": i } as CSSProperties} />)}
  </svg>,
];

/** Three principles, each with a small drawing that works while it is scrolled past. */
export function Working({ pillars }: { pillars: { title: string; body: string }[] }) {
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => onWay(Array.from(row.current!.children) as HTMLElement[], (el, at) => { el.style.setProperty("--k", span(at, 0.12, 0.56).toFixed(4)); el.style.setProperty("--at", at.toFixed(4)); }), []);
  return (
    <section aria-labelledby="pillars" className={styles.working}>
      <div className="container-x">
        <SplitHeading as="h2" id="pillars" className="t-section max-w-[12ch]" text="Principles in practice" />
        <ul ref={row}>
          {pillars.map((p, i) => (
            <li key={p.title}>
              {DRAWN[i]}
              <h3 className="t-h2">{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
