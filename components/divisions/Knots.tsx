"use client";

import { useEffect, useRef } from "react";
import { Reveal, SplitHeading } from "@/components/motion";
import { divisions } from "@/lib/content";
import { mix, span } from "@/lib/scene";
import styles from "./Knots.module.css";

const W = 1200, H = 240, MID = 128, N = 360;
type Draw = (k: number) => string;
const path = (at: (s: number) => [number, number], from = 0, to = 1, n = N) => {
  let d = "";
  for (let i = 0; i <= n; i++) { const [x, y] = at(from + ((to - from) * i) / n); d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }
  return d;
};
const seeded = (n: number) => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

/* Four lines in trouble. Each goes from what it is (k = 0) to straight (k = 1), from left to right. */
const LOOPS = 9;
/** the same round, again and again */
const again: Draw = (k) => path((s) => {
  const here = 1 - span(k * 1.5 - s * 0.5, 0, 1), a = s * LOOPS * Math.PI * 2, edge = Math.sin(Math.PI * Math.min(1, s * 1.02)) ** 0.35, R = 74 * here * edge;
  return [s * W + Math.sin(a) * R * 0.82, MID - (1 - Math.cos(a)) * R * 0.62];
});
/** a way with gaps in it */
const gaps: Draw = (k) => {
  let d = "";
  const n = 8, wide = W / n;
  for (let i = 0; i < n; i++) {
    const here = 1 - span(k * 1.6 - (i / n) * 0.6, 0, 1), cut = here * wide * 0.17, tilt = (seeded(i + 2) - 0.5) * 0.62 * here, y = MID + (seeded(i + 9) - 0.45) * 96 * here, c = (i + 0.5) * wide, l = wide / 2 - cut;
    d += `M${(c - Math.cos(tilt) * l).toFixed(1)} ${(y - Math.sin(tilt) * l).toFixed(1)}L${(c + Math.cos(tilt) * l).toFixed(1)} ${(y + Math.sin(tilt) * l).toFixed(1)}`;
  }
  return d;
};
/** pieces lying about in every direction */
const pieces: Draw = (k) => {
  let d = "";
  const n = 34, wide = W / n;
  for (let i = 0; i < n; i++) {
    const here = 1 - span(k * 1.5 - (i / n) * 0.5, 0, 1), a = (seeded(i) - 0.5) * 5.4 * here, x = mix((i + 0.5) * wide, seeded(i + 60) * W * 0.98 + 12, here), y = mix(MID, 26 + seeded(i + 130) * (H - 52), here), l = (wide / 2) * (1 + 0.1 * here);
    d += `M${(x - Math.cos(a) * l).toFixed(1)} ${(y - Math.sin(a) * l).toFixed(1)}L${(x + Math.cos(a) * l).toFixed(1)} ${(y + Math.sin(a) * l).toFixed(1)}`;
  }
  return d;
};
/** a line of numbers that ends some weeks ago */
const CHART = [0.2, 0.32, 0.26, 0.45, 0.38, 0.6, 0.5, 0.42, 0.66, 0.58, 0.8, 0.72, 0.94];
const chartAt = (s: number): [number, number] => { const f = s * (CHART.length - 1), i = Math.min(CHART.length - 2, Math.floor(f)), t = f - i; return [s * W, 214 - mix(CHART[i], CHART[i + 1], t * t * (3 - 2 * t)) * 180]; };
const late: Draw = (k) => path(chartAt, 0, mix(0.46, 1, k));

const KNOTS: { t: string; b: string; draw: Draw; chart?: boolean }[] = [
  { t: "Staff time lost to repetitive work", b: "Automations that move data and trigger the next step on their own.", draw: again },
  { t: "Enquiries and requests slip through", b: "AI-assisted triage that routes each one, with a person in the loop.", draw: gaps },
  { t: "Data in too many places", b: "Pipelines that bring it into one structure you can trust.", draw: pieces },
  { t: "Decisions made on old numbers", b: "Dashboards that stay current without anyone assembling them.", draw: late, chart: true },
];

/** What we are asked to fix on this side: four tangled lines, and each comes straight while it is scrolled past. */
export function Knots() {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const all = Array.from(list.current!.children).map((li, i) => ({ li: li as HTMLElement, line: li.querySelector<SVGPathElement>("[data-line]")!, tip: li.querySelector<HTMLElement>("[data-tip]"), was: -1, ...KNOTS[i] }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = window.innerHeight;
      all.forEach((n) => {
        const r = n.li.getBoundingClientRect();
        if (!still && (r.top > vh * 1.1 || r.bottom < -vh * 0.1)) return;
        const k = still ? 1 : span(1 - (r.top + r.height * 0.45) / vh, 0.2, 0.62);
        if (Math.abs(k - n.was) < 0.0005) return;
        n.was = k;
        n.line.setAttribute("d", n.draw(k));
        n.li.style.setProperty("--done", k.toFixed(3));
        if (n.tip) { const [x, y] = chartAt(mix(0.46, 1, k)); n.tip.style.left = `${(x / W) * 100}%`; n.tip.style.top = `${(y / H) * 100}%`; n.tip.toggleAttribute("data-now", k > 0.96); }
      });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);

  return (
    <section id="knots" aria-labelledby="knots-title" className={styles.knots}>
      <div className="container-x lead-pair">
        <SplitHeading as="h2" id="knots-title" className="t-display max-w-[11ch]" text="Four knots" accent="we untie." />
        <Reveal as="p" delay={0.15}>{divisions.intelligence.body}</Reveal>
      </div>
      <ul ref={list} className={styles.list}>
        {KNOTS.map((k) => (
          <li key={k.t}>
            <div className={styles.line} aria-hidden>
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none"><path data-line d={k.draw(0)} vectorEffect="non-scaling-stroke" /></svg>
              {k.chart && <span data-tip className={styles.tip}><i /><b>Last month</b><b>Now</b></span>}
            </div>
            <div className={`container-x ${styles.words}`}>
              <h3 className={styles.asked}>{k.t}</h3>
              <p className={styles.answer}>{k.b}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
