"use client";

import { useEffect, useRef } from "react";
import type { Room } from "@/lib/content";
import { layStrand } from "@/lib/strand";
import { Shot } from "@/components/products/Shot";
import { RoomButton, Walk } from "@/components/products/Walk";
import { Reveal, SplitHeading } from "@/components/motion";
import styles from "./Board.module.css";

/** The product's six screens, pinned to one wall in the order the work goes through them. */
export function Board({ rooms }: { rooms: Room[] }) {
  const wall = useRef<HTMLDivElement>(null);
  const string = useRef<SVGPathElement>(null);
  const shade = useRef<SVGPathElement>(null);
  useEffect(() => layStrand({
    root: wall.current!,
    paths: [string.current!, shade.current!],
    tip: 0.82,
    build: (box, w) => {
      const pins = Array.from(wall.current!.querySelectorAll("[data-tack]"));
      const at = pins.map(box), sheets = pins.map((p) => box(p.parentElement!));
      const sag = (x: number, y: number, X: number, Y: number) => ` Q${(x + X) / 2} ${(y + Y) / 2 + Math.min(46, Math.abs(X - x) * 0.09)} ${X} ${Y}`;
      let d = `M-20 ${at[0].cy - 70}` + sag(-20, at[0].cy - 70, at[0].cx, at[0].cy);
      for (let i = 1; i < at.length; i++) {
        const a = at[i - 1], b = at[i];
        const under = Math.abs(a.cx - b.cx) < 60;
        if (w >= 900 && !under) d += sag(a.cx, a.cy, b.cx, b.cy);
        else {
          // down the wall, the string goes round the print, through the free space beside it
          const right = i % 2 === 1, side = right ? sheets[i - 1].r + 15 : sheets[i - 1].x - 15, k = right ? 1 : -1;
          d += ` C${a.cx + k * 70} ${a.cy + 22} ${side} ${a.cy + 6} ${side} ${a.cy + 90} V${b.cy - 78} C${side} ${b.cy - 24} ${b.cx + k * 60} ${b.cy - 30} ${b.cx} ${b.cy}`;
        }
      }
      const z = at[at.length - 1];
      d += w >= 900 ? sag(z.cx, z.cy, -20, z.cy + 40) : ` C${z.cx - 80} ${z.cy + 26} ${sheets[5].x - 22} ${z.cy + 10} -20 ${z.cy + 60}`;
      return { d };
    },
  }), []);

  return (
    <section id="board" aria-labelledby="board-title" className={styles.board} data-ambient="0.3">
      <div className={`container-x ${styles.head}`}>
        <SplitHeading as="h2" id="board-title" className="t-display" text="It is all" accent="on one wall." />
        <Reveal as="p" delay={0.12} className="t-lead">The real screens, with a made-up company in them. Press one to look closer.</Reveal>
      </div>
      <Walk rooms={rooms}>
        <div ref={wall} className={styles.wall}>
          <ol className={styles.prints}>
            {rooms.map((r, i) => (
              <li key={r.id} data-knot className={styles[r.id]}>
                <RoomButton index={i} className={styles.print}>
                  <span data-room={r.id} className={styles.picture} aria-hidden><Shot piece={r.picture} sizes="(min-width: 900px) 31vw, 80vw" /></span>
                  <span className={styles.name}>{r.name}</span>{" "}
                  <span className={styles.line}>{r.line}<span className="sr-only"> See the screen.</span></span>
                </RoomButton>
                <i data-tack className={styles.pin} aria-hidden />
              </li>
            ))}
          </ol>
          <svg className={styles.string} aria-hidden>
            <path ref={shade} className={styles.shade} />
            <path ref={string} />
          </svg>
        </div>
      </Walk>
    </section>
  );
}
