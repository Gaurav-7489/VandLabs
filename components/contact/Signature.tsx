"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { soft } from "@/lib/pen";
import styles from "./Letter.module.css";

type Glyphs = Record<string, [number, string]>;

/** Signs the letter with the name that is typed, letter by letter. A script it can't write stays in type. */
export function Signature({ name }: { name: string }) {
  const [glyphs, setGlyphs] = useState<Glyphs | null>(null);
  const pen = useRef<SVGSVGElement>(null);
  const text = name.trim();

  useEffect(() => {
    if (!text || glyphs) return;
    let off = false;
    import("./glyphs").then((m) => { if (!off) setGlyphs(Object.fromEntries(Object.entries(m.default).map(([c, [w, d]]) => [c, [w, soft(d)]]))); }).catch(() => {});
    return () => { off = true; };
  }, [text, glyphs]);

  // new letters are written one after the other
  useLayoutEffect(() => {
    pen.current?.querySelectorAll<SVGPathElement>("path:not([data-on])").forEach((p, i) => { p.style.animationDelay = `${i * 90}ms`; p.dataset.on = ""; });
  });

  if (!text || !glyphs) return <span className={styles.signature} aria-hidden />;
  // a letter it doesn't have loses its accent first
  const letters = Array.from(text).flatMap((c) => (glyphs[c] ? [c] : Array.from(c.normalize("NFD").replace(/\p{M}/gu, "")).map((b) => (glyphs[b] ? b : ""))));
  if (letters.filter((c) => !c).length > letters.length / 4) return <span className={`${styles.signature} ${styles.typed}`} aria-hidden>{text}</span>;
  const drawn = letters.filter(Boolean).reduce<{ list: { c: string; at: number }[]; x: number }>((s, c) => ({ list: [...s.list, { c, at: s.x }], x: s.x + glyphs[c][0] }), { list: [], x: 0 });
  return (
    <svg ref={pen} className={styles.signature} viewBox={`-20 0 ${drawn.x + 60} 270`} data-signature aria-hidden>
      {drawn.list.map(({ c, at }, i) => glyphs[c][1] && <path key={`${i}${c}`} d={glyphs[c][1]} transform={`translate(${at} 175)`} pathLength={1} />)}
    </svg>
  );
}
