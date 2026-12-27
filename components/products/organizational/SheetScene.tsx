"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ProductPicture } from "@/lib/content";
import { COLUMNS, sheet } from "@/lib/sample-sheet";
import { clamp, ease, fade, glideTo, mix, playScene, span } from "@/lib/scene";
import { Shot } from "@/components/products/Shot";
import styles from "./SheetScene.module.css";

const ROW = 34; // height of a row at full size
const PROMISE = 2; // the row that is followed, counted like the product counts: the heading is row 1
const TASK = 24;
const LIT = [PROMISE, 9, 13]; // the rows that light up
const FOLLOWED = 0;
const yOf = (row: number) => (row - 0.5) * ROW;
const cells = (r: readonly string[]) => [r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7]];
const NAMES = ["type", "id", "title", "customer", "owner", "due", "status", "waits"];

function Row({ row, className, innerRef }: { row: number; className?: string; innerRef?: (e: HTMLDivElement | null) => void }) {
  return (
    <div ref={innerRef} className={`${styles.row} ${className ?? ""}`} data-row={row}>
      <i>{row}</i>
      {cells(row === 1 ? COLUMNS : sheet[row - 2]).map((c, i) => <span key={i} data-cell={NAMES[i]}>{c}</span>)}
    </div>
  );
}

/** Where the camera is, in screens of scroll: from one view to the next, with a rest in between. */
const MOVES = [
  [0.05, 0.95],
  [1.35, 1.95],
  [2.5, 3.15],
  [3.6, 4.55],
  [5.05, 5.65],
] as const;
const SCREENS = 6.2;

type View = { ax: number; ay: number; x: number; y: number; s: number; rx: number; ry: number };

/**
 * A real spreadsheet of 64 rows lies in front of the reader like a field. Scrolling lifts it upright,
 * four things light up, and the camera follows a red thread from one promise to the task it waits for.
 */
export function SheetScene({ story, observation, notes: said, children }: {
  story: { title: string; body: string }[];
  observation: ProductPicture;
  /** what is wrong with each of the rows that light up */
  notes: { name: string; why: string[] }[];
  children: ReactNode;
}) {
  const track = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const thread = useRef<SVGPathElement>(null);
  const horizon = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const lit = useRef<(HTMLDivElement | null)[]>([]);
  const task = useRef<HTMLDivElement | null>(null);
  const copies = useRef<(HTMLDivElement | null)[]>([]);
  const notes = useRef<(HTMLLIElement | null)[]>([]);
  const wires = useRef<(SVGPathElement | null)[]>([]);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = track.current!;
    const st = view.current!;
    const pl = plane.current!;
    let W = 0, H = 0, pw = 1, ph = 1, narrow = false, len = 1;
    let views: View[] = [];
    let panFrom = 0;
    let ends: { x: number; y: number }[] = []; // where the wires leave the notes

    const measure = (w: number, h: number) => {
      W = w;
      H = h;
      narrow = window.matchMedia("(max-width: 899px) and (max-aspect-ratio: 23/20)").matches;
      pw = pl.offsetWidth;
      ph = pl.offsetHeight;
      // the thread: out of the last cell of the promise, down the sheet, into the name of the task
      const from = lit.current[FOLLOWED]!.querySelector<HTMLElement>("[data-cell=waits]")!;
      const to = task.current!.querySelector<HTMLElement>("[data-cell=title]")!;
      const x0 = from.offsetLeft + 44, y0 = yOf(PROMISE) + 9, x1 = to.offsetLeft - 2, y1 = yOf(TASK);
      thread.current!.setAttribute("d", `M${x0} ${y0} C${x0 + 10} ${y0 + 150} ${pw * 0.86} ${y0 + 220} ${pw * 0.58} ${mix(y0, y1, 0.44)} S${x1 - (narrow ? 26 : 150)} ${y1 - 130} ${x1} ${y1}`);
      len = thread.current!.getTotalLength();

      // the field begins under the words, whatever they need
      horizon.current!.style.setProperty("--line", `${words.current!.offsetHeight - (narrow ? 0 : 14)}px`);
      const wide = (W * 0.94) / pw;
      const top = H * (narrow ? 0.6 : H < 480 ? 0.64 : 0.56);
      const near = narrow ? 1.12 : Math.min(wide, 1.35);
      panFrom = narrow ? W / 2 / near - 14 : pw / 2;
      views = [
        { ax: pw / 2, ay: 0, x: W / 2, y: words.current!.offsetHeight + (narrow ? 18 : 6), s: narrow ? 1.05 : Math.max(1, (W * 0.98) / pw), rx: 60, ry: 0 },
        narrow
          ? { ax: pw / 2, ay: ph * 0.3, x: W / 2, y: H * 0.62, s: (W * 0.94) / pw, rx: 0, ry: 0 }
          : { ax: pw / 2, ay: ph / 2, x: W * 0.71, y: H * 0.5, s: Math.min((H * 0.9) / ph, (W * 0.46) / pw), rx: 0, ry: -20 },
        narrow
          ? { ax: pw / 2, ay: 0, x: W / 2, y: H * 0.5, s: (W * 0.94) / pw, rx: 0, ry: 0 }
          : { ax: pw, ay: yOf(7.5), x: W * 0.985, y: H * 0.5, s: (W * 0.6) / pw, rx: 0, ry: 0 },
        { ax: panFrom, ay: yOf(PROMISE), x: W / 2, y: top, s: near, rx: 0, ry: 0 },
        { ax: panFrom, ay: yOf(TASK), x: W / 2, y: top, s: near, rx: 0, ry: 0 },
        // the sheet makes room for the words, and the late row stays in view above the sentence
        { ax: narrow ? panFrom : 0, ay: yOf(TASK), x: W * 0.5, y: narrow ? H * 0.42 : H * 0.2, s: near * (narrow ? 0.86 : 0.92), rx: 0, ry: 0 },
      ];
      ends = notes.current.map((n) => { const r = n!.getBoundingClientRect(), v = st.getBoundingClientRect(); return { x: r.right - v.left + 14, y: r.top - v.top + 17 }; });
    };

    let time = 0;
    const draw = (at: number, dt: number) => {
      const u = at * SCREENS;
      time += dt;
      // the view between two stops
      let i = 0;
      while (i < MOVES.length - 1 && u > MOVES[i][1]) i++;
      const p = ease(clamp((u - MOVES[i][0]) / (MOVES[i][1] - MOVES[i][0])));
      const a = views[i], b = views[i + 1];
      const c = {} as View;
      for (const k of ["ax", "ay", "x", "y", "rx", "ry"] as const) c[k] = mix(a[k], b[k], p);
      c.s = a.s * Math.pow(b.s / a.s, p);
      c.s *= 1 + (u - (i + p)) * 0.014; // never quite still
      if (i === 0) c.ay += (26 + Math.sin(time * 0.22) * 26) * (1 - p);
      const run = span(u, MOVES[3][0], MOVES[3][1] - 0.05);
      if (narrow && u > MOVES[2][0]) {
        // a phone reads along the row to its last cell, then travels with the thread
        const right = pw - W / 2 / c.s + 14;
        const read = span(u, 3.18, 3.55);
        const head = thread.current!.getPointAtLength(run * len);
        const along = mix(panFrom, right, read);
        const follow = clamp(head.x, panFrom, right);
        c.ax = i === 2 ? along : i === 3 ? mix(along, follow, span(u, 3.6, 3.75)) : c.ax;
      }
      if (i === 3) c.ay = mix(yOf(PROMISE), yOf(TASK), run);
      pl.style.transform = `translate3d(${c.x}px,${c.y}px,0) rotateX(${c.rx}deg) rotateY(${c.ry}deg) scale(${c.s}) translate(${-c.ax}px,${-c.ay}px)`;

      const gone = span(u, 0.05, 0.42);
      fade(words.current!, 1 - gone);
      words.current!.style.transform = `translate3d(0,${-gone * 60}px,0)`;
      horizon.current!.style.opacity = String(1 - span(u, 0.25, 0.85));
      veil.current!.style.opacity = String(narrow ? span(u, 0.5, 0.9) : span(u, 2.6, 3.05) * (1 - span(u, 5.1, 5.6) * (narrow ? 0.4 : 1)));

      const dim = span(u, 1.3, 1.65);
      base.current!.style.opacity = String(1 - dim * 0.72 - span(u, 5.05, 5.5) * 0.18);
      lit.current.forEach((e, n) => {
        const on = span(u, 1.4 + n * 0.13, 1.62 + n * 0.13);
        const stay = n === FOLLOWED ? 1 - span(u, 4.0, 4.4) * 0.5 : 1 - span(u, 2.5, 2.9) * 0.85;
        e!.style.opacity = String(on * stay);
        const show = on * (1 - span(u, 2.42, 2.6));
        notes.current[n]!.style.opacity = String(show);
        // a wire from the note to its row
        const w = wires.current[n]!;
        w.style.opacity = narrow ? "0" : String(show);
        if (!narrow && show > 0) {
          const y = c.y + (yOf(LIT[n]) - c.ay) * c.s, x = c.x - c.ax * c.s, { x: x0, y: y0 } = ends[n];
          w.setAttribute("d", `M${x0} ${y0} C${mix(x0, x, 0.55)} ${y0} ${mix(x0, x, 0.45)} ${y} ${x} ${y}`);
          w.style.strokeDashoffset = String(1 - on);
        }
      });
      lit.current[FOLLOWED]!.style.setProperty("--mark", String(span(u, narrow ? 3.3 : 3.1, narrow ? 3.55 : 3.35)));
      task.current!.style.opacity = String(span(u, 4.2, 4.5));
      task.current!.style.setProperty("--mark", String(span(u, 4.45, 4.7)));
      thread.current!.style.strokeDasharray = `${len}`;
      thread.current!.style.strokeDashoffset = String(len * (1 - run));
      thread.current!.style.opacity = run > 0.002 ? "1" : "0";

      const stops = [MOVES[0][1], MOVES[1][1], MOVES[2][1], MOVES[3][1], MOVES[4][1]];
      copies.current.forEach((e, n) => {
        const from = n ? MOVES[n][0] : 0.5;
        const w = span(u, mix(from, stops[n], 0.45), stops[n]) * (n < 4 ? 1 - span(u, MOVES[n + 1][0] - 0.04, mix(MOVES[n + 1][0], stops[n + 1], 0.4)) : 1);
        e!.style.opacity = String(w);
        const before = u < stops[n];
        e!.style.transform = `translate3d(0,${(1 - w) * (before ? 34 : -34)}px,0)`;
      });
      const up = span(u, 5.15, 5.75);
      card.current!.style.opacity = String(up);
      card.current!.style.transform = `translate3d(0,${(1 - up) * H * 0.3}px,0) rotate(${(1 - up) * 2.5}deg)`;
    };
    return playScene({ track: root, view: st, measure, draw, rate: 5.5, top: 0.19 });
  }, []);

  return (
    <section ref={track} data-hero data-pin data-ambient="0.4" aria-labelledby="product-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={view} className={styles.stage}>
        <div className={styles.space} aria-hidden>
          <div ref={plane} className={styles.plane}>
            <div ref={base} className={styles.base}>
              <Row row={1} className={styles.heading} />
              {sheet.map((_, i) => <Row key={i} row={i + 2} />)}
            </div>
            {LIT.map((row, n) => <Row key={row} row={row} className={styles.lit} innerRef={(e) => { lit.current[n] = e; }} />)}
            <Row row={TASK} className={`${styles.lit} ${styles.late}`} innerRef={(e) => { task.current = e; }} />
            <svg className={styles.thread}><path ref={thread} /></svg>
          </div>
        </div>
        <div ref={horizon} className={styles.horizon} aria-hidden />
        <div ref={veil} className={styles.veil} aria-hidden />
        <svg className={styles.wires} aria-hidden>{LIT.map((row, n) => <path key={row} ref={(e) => { wires.current[n] = e; }} pathLength={1} />)}</svg>
        <div ref={words} className={styles.words} onFocus={(e) => { if (e.target.matches(":focus-visible")) glideTo(track.current!); }}>{children}</div>
        <div className={styles.copies}>
          {story.map((s, n) => (
            <div key={s.title} ref={(e) => { copies.current[n] = e; }} className={styles.copy}>
              <h2 className="t-section">{s.title}</h2>
              {s.body ? <p>{s.body}</p> : null}
              {n === 1 ? (
                <ul className={styles.notes}>
                  {said.map((l, k) => (
                    <li key={l.name} ref={(e) => { notes.current[k] = e; }}>
                      <b>{l.name}</b>
                      {l.why.map((y) => <span key={y}>{y}</span>)}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
        <div ref={card} className={styles.card}>
          <Shot piece={observation} sizes="(min-width: 900px) 520px, 92vw" />
          <span className={styles.end} data-thread-end aria-hidden />
        </div>
      </div>
    </section>
  );
}
