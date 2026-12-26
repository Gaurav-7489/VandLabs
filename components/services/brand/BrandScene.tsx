"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { fade, heights, lineEnd, mix, playScene, span } from "@/lib/scene";
import { PIP } from "./prints";
import { makeRoom, type Frame, type Room, type Show } from "./room";
import styles from "./BrandScene.module.css";

const SCREENS = 5;
const STEPS = [
  { head: "One shop, eight strangers.", line: "Each piece was made in a hurry, by somebody else.", at: [0.6, 1.24] },
  { head: "So we clear the table.", line: "And ask what people should remember you for.", at: [1.4, 1.9] },
  { head: "First a mark.", line: "Simple enough to draw from memory.", at: [2.06, 2.6] },
  { head: "Then a color.", line: "One, and with confidence.", at: [2.76, 3.32] },
  { head: "Then a voice.", line: "The same words in the same type, wherever they appear.", at: [3.48, 4.02] },
  { head: "Now they belong together.", line: "On the street, on a screen and in the hand.", at: [4.2, 99] },
];
/* who comes first when something travels around the table: sign, bag, box, phone, poster, cards, letter */
const TURN = [0, 6, 1, 1, 2, 2, 2, 3, 7, 4, 5];
const DONE: Show = { hurried: () => 0, color: () => 1, mark: () => 1, type: () => 1 };

type Text = { crumbs: number; title: number; words: number; end: number };
/* on a wide screen the things move over while the title stands there, so that it ends before the box */
const left = (w: number, h: number, end: number) => {
  const wide = Math.min(w * 0.6, h * 0.89); // how wide the things are
  return Math.max(0.375, Math.min((2 * (end + 36 + wide * 0.31)) / w - 0.975, 0.975 - (wide * 0.9) / w));
};
const frame = (w: number, h: number, u: number, at: Text): Frame =>
  w > h
    ? { box: [mix(left(w, h, at.end), 0.375, span(u, 0.1, 0.5)), 0.085, 0.975, 0.965], edge: [0, 0, 0, 0.1], near: mix(1.05, 1, span(u, 0, 4)) }
    : { box: [0.03, mix(Math.max(0.115, (at.crumbs + 10) / h), 0.115, span(u, 0.1, 0.5)), 0.97, Math.min(0.6, (mix(at.title, at.words, span(u, 0.1, 0.5)) - 10) / h)], edge: [0, 0, 0, 0.07], near: mix(1.04, 1, span(u, 0, 4)) };

/** Everything one small shop prints, on one table: first made by eight people in a hurry, then as one. */
export function BrandScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = track.current, view = stage.current, cv = canvas.current;
    if (!el || !view || !cv) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [intro] = view.querySelectorAll<HTMLElement>("[data-intro]"), steps = Array.from(view.querySelectorAll<HTMLElement>("[data-step]"));
    const label = view.querySelector<HTMLElement>("[data-label]")!;
    const night = () => !document.documentElement.classList.contains("light");
    let room: Room | null = null, off = false, w = 1, h = 1, was = -1, on = 0, at: Text = { crumbs: 0, title: 1, words: 1, end: 0 };

    const paint = (u: number) => {
      if (!room) return;
      const come = (a: number, each: number, long: number) => (i: number) => span(u, a + TURN[i] * each, a + TURN[i] * each + long);
      const slap = come(0.34, 0.055, 0.14), wash = come(1.3, 0.035, 0.32);
      const show: Show = still ? DONE : { hurried: (i) => slap(i) + wash(i), color: come(2.62, 0.045, 0.36), mark: come(1.96, 0.05, 0.16), type: come(3.4, 0.045, 0.26) };
      room.draw(show, frame(w, h, still ? 9 : u, at), still ? 1 : on * mix(0.75, 1, span(u, 2.6, 3.2)));
    };
    const words = (u: number) => {
      const out = span(u, 0.14, 0.42);
      fade(intro, 1 - out);
      label.style.opacity = span(u, 0.45, 0.65).toFixed(3); // nothing is made up while the things are blank
      intro.style.transform = `translateY(${(-out * h * 0.08).toFixed(1)}px)`;
      steps.forEach((n, i) => {
        const [a, b] = STEPS[i].at, come = span(u, a, a + 0.14), go = span(u, b, b + 0.13);
        fade(n, come * (1 - go));
        n.style.transform = `translateY(${((1 - come) * 30 - go * 24).toFixed(1)}px)`;
      });
    };
    const measure = (width: number, height: number) => {
      w = width;
      h = height;
      was = -1;
      at = still ? { crumbs: 0, title: h, words: h, end: 0 } : { ...heights(view), end: lineEnd(view, view.querySelectorAll<HTMLElement>("h1")) };
      room?.size(w, h);
      if (still) paint(0);
    };
    let u = 0, dirty = 0;
    const draw = (at: number, dt: number) => {
      u = at * SCREENS;
      words(u);
      const lit = on;
      if (room) on = Math.min(1, on + dt * 1.1); // the light goes on once the picture is here
      if (u === was && on === lit && !dirty) return;
      dirty = 0;
      was = u;
      paint(u);
    };

    makeRoom(cv, view.clientWidth > view.clientHeight ? "wide" : "tall", night(), PIP, !still).then((r) => {
      if (off) return r?.free();
      if (!r) { view.dataset.flat = "1"; return; } // no WebGL: a finished picture stands in
      room = r;
      room.size(w, h);
      dirty = 1;
      if (still) paint(0);
      cv.dataset.on = "1";
    }).catch(() => { view.dataset.flat = "1"; });
    const theme = new MutationObserver(() => { room?.theme(night()).then(() => { if (still) paint(0); dirty = 1; was = -1; }); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    let stop = () => {};
    if (still) {
      const once = () => measure(cv.clientWidth, cv.clientHeight), ro = new ResizeObserver(once);
      once();
      ro.observe(cv);
      stop = () => ro.disconnect();
    } else stop = playScene({ track: el, view, measure, draw, top: 0.2 });
    return () => { off = true; stop(); theme.disconnect(); room?.free(); };
  }, []);

  return (
    <section ref={track} data-hero data-calm data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.flat} aria-hidden />
        <canvas ref={canvas} className={styles.canvas} role="img" aria-label="A shop sign, a poster, a bag, a box, a phone, a letter, two cards and a cup on a table. At first each looks different. At the end all of them share one mark, one color and one typeface." />
        <div data-intro className={styles.intro}>{children}</div>
        <ol className={styles.steps} aria-label="From eight looks to one">
          {STEPS.map((s) => (
            <li key={s.head} data-step><h2 className="t-display">{s.head}</h2><p className="t-lead">{s.line}</p></li>
          ))}
        </ol>
        <p data-label className={`demo-label ${styles.label}`}>Illustrative. The shop is made up.</p>
      </div>
    </section>
  );
}
