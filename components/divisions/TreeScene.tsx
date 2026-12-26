"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { detectWebGL } from "@/lib/hooks";
import { clamp, fade, mix, playScene, span } from "@/lib/scene";
import type { Spot, Tree } from "./tree";
import styles from "./StudioScene.module.css";
import own from "./TreeScene.module.css";

const SCREENS = 6;
const STEPS = [
  { head: "What people see is finished work.", line: "A reply, a report, an appointment that found its way into the calendar.", at: [0.5, 1.2] },
  { head: "It lives on what lies below.", line: "Mail, spreadsheets, notes and calendars. Everything is there, only in ten places.", at: [1.6, 2.35] },
  { head: "So we connect it once.", line: "Every root ends in something you already use.", at: [2.55, 3.35] },
  { head: "Then new work grows out of it.", line: "What is routine runs by itself. What is new gets noticed.", at: [3.75, 4.5] },
  { head: "And one leaf is always yours.", line: "Whatever needs a person comes to a person. You decide.", at: [4.75, 99] },
];
/* a word, and where about on the tree it belongs: leaves by place, records by what they are */
const LEAVES: [string, number, number][] = [["Reply written", -2.2, 8.2], ["Invoice matched", 2.9, 7.4], ["Numbers ready", -4.2, 5.4], ["Visit booked", 4.2, 5.2]];
const CARDS: [string, number, number, number][] = [["Inbox", 0, -3.2, -1.8], ["Spreadsheet", 1, 1.6, -1.9], ["Phone notes", 2, -2.8, -4.2], ["Calendar", 3, 4.4, -3.9], ["Shared drive", 4, 1.8, -5.6], ["Invoices", 5, -0.4, -3.4]];

/** Where the camera is: at what place of the scene, how high it looks, and how many units fit its height. */
const WAY = [[0, 4.75, 13.2], [0.3, 4.9, 12.8], [0.75, 5.9, 10.8], [1.15, 5.9, 10.6], [1.6, -2.9, 9], [3.05, -2.9, 9.1], [3.75, 4.9, 12.6], [6, 4.75, 13.2]];
const view = (u: number, k: 1 | 2) => {
  const i = Math.max(1, WAY.findIndex((p) => p[0] >= u)), a = WAY[i - 1], b = WAY[i];
  return mix(a[k], b[k], span(u, a[0], b[0]));
};

/** A tree seen above and below the ground: scattered records, the roots that find them, and what grows out of it. */
export function TreeScene({ children, picture }: { children: ReactNode; picture: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = track.current, box = stage.current, cv = canvas.current;
    if (!el || !box || !cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [intro] = box.querySelectorAll<HTMLElement>("[data-intro]"), steps = Array.from(box.querySelectorAll<HTMLElement>("[data-step]"));
    const words = Array.from(box.querySelectorAll<HTMLElement>("[data-word]"));
    const night = () => !document.documentElement.classList.contains("light");
    let tree: Tree | null = null, spots: Spot[] = [], w = 1, h = 1, wide = true, off = false, clock = 0, born = 0, gust = 0, px = 0, kit: typeof import("./tree") | null = null;
    const mouse = { x: 0, v: 0 };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const x = (e.clientX / w) * 2 - 1;
      mouse.v = Math.min(1, mouse.v + Math.abs(x - mouse.x) * 0.9);
      mouse.x = x;
    };
    box.addEventListener("pointermove", move, { passive: true });

    const measure = (width: number, height: number) => { w = width; h = height; wide = w > h; tree?.size(w, h); };
    const draw = (at: number, dt: number) => {
      const u = at * SCREENS;
      clock += dt;
      const out = span(u, 0.12, 0.42);
      fade(intro, 1 - out);
      intro.style.transform = `translateY(${(-out * h * 0.08).toFixed(1)}px)`;
      steps.forEach((n, i) => {
        const [a, b] = STEPS[i].at, come = span(u, a, a + 0.18), go = span(u, b, b + 0.16);
        fade(n, come * (1 - go));
        n.style.transform = `translateY(${((1 - come) * 30 - go * 24).toFixed(1)}px)`;
      });
      if (!tree || !kit) return;
      born = Math.min(1, born + dt / 3.2);
      mouse.v *= Math.exp(-dt * 1.6);
      gust += (mouse.v - gust) * Math.min(1, dt * 3);
      px += (mouse.x - px) * Math.min(1, dt * 3);
      const young = 1 - (1 - born) ** 2.2, roots = span(u, 2.4, 3.1), rise = span(u, 3.15, 3.5) * (1 - 0.65 * span(u, 4.2, 4.8)), aspect = w / h;
      // on a tall screen the picture sits in the upper part, and the crown fills the width
      const low = u > 1.38 && u < 3.4, tall = view(u, 2) * (wide ? Math.max(1, 1.5 / aspect) : Math.max(1.5, (low ? 10.4 : 10.9) / aspect / view(u, 2))), half = (tall / 2) * aspect;
      const under = span(u, 1.15, 1.6) * (1 - span(u, 3.05, 3.75)), x = wide ? -Math.min(half * 0.44, Math.max(0, half - 5.4) + 0.5) : 0.4 * under;
      const y = view(u, 1) - (wide ? 0 : tall * mix(mix(0.19, 0.16, span(u, 0.3, 0.75)), 0.215, under));
      tree.look(x, y, tall, -0.35 + u * 0.17 + px * 0.1, 0.015 + 0.03 * span(u, 3.4, 4), wide ? half * 0.8 : half * 6, wide ? half * 1.6 : half * 6);
      tree.live({ t: clock, gust, trunk: young, leaves: clamp((born - 0.42) / 0.58) * 1.02, full: mix(0.6, 1.1, span(u, 3.4, 4.3)), lit: mix(mix(1, 0.72, span(u, 1, 1.5)), 1, span(u, 3.3, 3.9)), roots: Math.max(0.055, roots), pull: span(u, 2.7, 3.1), rise });

      // the red leaf: on its twig, then down to the reader
      const fall = clamp((u - 4.7) / 1.05), hang = tree.mine.clone().applyMatrix4(tree.tree.matrixWorld), S = tree.red;
      const land = new kit.THREE.Vector3(x + half * (wide ? -0.19 : 0.6), y - tall * (wide ? 0.13 : 0.07), 5), k = span(fall, 0, 1), sway = Math.sin(fall * Math.PI * 3.2) * (1 - k * 0.6) * span(fall, 0, 0.15);
      S.position.lerpVectors(hang, land, k).add(new kit.THREE.Vector3(sway * 0.9, 0.35 * Math.abs(sway), 0));
      S.position.x += Math.sin(clock * 0.9 + 1) * 0.03;
      S.scale.setScalar(mix(0.62, wide ? 1.7 : 1.9, k) * clamp((born - 0.75) * 5));
      S.rotation.set(-0.5 + sway * 0.7 + k * 0.1, 0.35 + sway * 0.9 + Math.sin(clock * 0.8) * 0.12, 2.5 + sway * 0.9 - k * 1.1 + Math.sin(clock * 1.1) * 0.05);
      tree.draw();

      words.forEach((n, i) => {
        const leaf = i < LEAVES.length, s = spots[i], [a, b] = tree!.at(s.p);
        const on = leaf ? span(u, 0.62 + i * 0.07, 0.8 + i * 0.07) * (1 - span(u, 1.12, 1.25)) : span(u, 1.62 + (i % 6) * 0.06, 1.8 + (i % 6) * 0.06) * (1 - span(u, 3.05, 3.2));
        n.style.opacity = on.toFixed(3);
        n.toggleAttribute("data-on", leaf || roots * 1.14 > s.far);
        n.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`;
        n.toggleAttribute("data-left", a > w * (wide ? 0.86 : 0.62));
      });
      cv.style.opacity = "1";
    };

    if (!detectWebGL()) box.dataset.flat = "1";
    else import("./tree").then((k) => {
      if (off) return;
      const made = k.makeTree(cv, night(), { leaves: LEAVES.map(([, x, y]) => [x, y]), records: CARDS.map(([, kind, x, y]) => [kind, x, y]) });
      if (!made) { box.dataset.flat = "1"; return; }
      kit = k;
      made.theme(night());
      made.size(w, h);
      spots = made.spots;
      tree = made;
      box.dataset.live = "1";
    }).catch(() => { box.dataset.flat = "1"; });
    const theme = new MutationObserver(() => tree?.theme(night()));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const stop = playScene({ track: el, view: box, measure, draw, top: 0.16 });
    return () => { off = true; stop(); theme.disconnect(); box.removeEventListener("pointermove", move); tree?.free(); };
  }, []);

  return (
    <section ref={track} data-hero data-ambient="0" data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.flat}>{picture}</div>
        <canvas ref={canvas} className={`${styles.canvas} ${own.canvas}`} aria-hidden />
        <div className={own.words} aria-hidden>
          {[...LEAVES, ...CARDS].map(([t]) => <span key={t} data-word><i /><b>{t}</b></span>)}
        </div>
        <div data-intro className={styles.intro}>{children}</div>
        <ol className={styles.steps} aria-label="How it works">
          {STEPS.map((s) => (
            <li key={s.head} data-step><h2 className="t-display">{s.head}</h2><p className="t-lead">{s.line}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
