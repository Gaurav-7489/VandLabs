"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MARK_BOX, MARK_POLYS } from "@/lib/mark";
import { detectWebGL } from "@/lib/hooks";
import { fade, mix, playScene, span } from "@/lib/scene";
import styles from "@/components/divisions/StudioScene.module.css";
import own from "./PiecesScene.module.css";
import type { Pieces } from "./pieces";

const SCREENS = 5;
const STEPS = [
  { head: "From outside, it is loose parts.", line: "People, habits, tools and numbers. Each of them makes sense on its own.", at: [0.5, 1.15] },
  { head: "So we walk around it.", line: "We ask, watch and listen, before anyone draws a screen.", at: [1.4, 2.15] },
  { head: "Until it makes sense.", line: "There is one place from which everything lines up. Finding it is most of the work.", at: [2.7, 3.45] },
  { head: "Then we build it to hold from every side.", line: "For your customers, for your team, and for you.", at: [3.75, 99] },
];
/** The way through the room: place in the scene, around, up, how far off, and what is looked at (toward the place to stand, height). */
const WAY = [
  [0, 0.86, 0.13, 20, 0, 0], [0.5, 1.02, 0.16, 18, 0, 0], [1.15, 1.3, 0.2, 18.5, 0, 0], [1.75, -0.72, 0.42, 39, 5.2, -0.6], [2.15, -0.76, 0.36, 39, 5.4, -0.6],
  [2.72, 0, 0, 17, 0, 0], [3.5, 0, 0, 17, 0, 0], [4.15, -0.62, 0.16, 18, 0, -0.3], [5, -0.2, 0.2, 18, 0, -0.3],
];
const way = (u: number, k: number) => {
  const i = Math.max(1, WAY.findIndex((p) => p[0] >= u)), a = WAY[i - 1], b = WAY[i] ?? a;
  return mix(a[k], b[k], span(u, a[0], b[0] + 1e-6));
};

/** The room with the loose pieces, and the one place from which they are our mark. */
export function PiecesScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = track.current, box = stage.current, cv = canvas.current;
    if (!el || !box || !cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [intro] = box.querySelectorAll<HTMLElement>("[data-intro]"), steps = Array.from(box.querySelectorAll<HTMLElement>("[data-step]"));
    const night = () => !document.documentElement.classList.contains("light");
    let room: Pieces | null = null, w = 1, h = 1, wide = true, off = false, clock = 0, on = 0, px = 0, py = 0;
    const mouse = { x: 0, y: 0 };
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") { mouse.x = (e.clientX / w) * 2 - 1; mouse.y = (e.clientY / h) * 2 - 1; } };
    box.addEventListener("pointermove", move, { passive: true });

    const fit = () => {
      const aspect = w / h;
      room?.size(w, h, wide ? Math.max(9, 14.6 / aspect) : 7.7 / aspect);
    };
    const measure = (width: number, height: number) => { w = width; h = height; wide = w > h; fit(); };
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
      if (!room) return;
      on = Math.min(1, on + dt / 1.8);
      px += (mouse.x - px) * Math.min(1, dt * 3);
      py += (mouse.y - py) * Math.min(1, dt * 3);
      const there = span(u, 2.35, 2.72) * (1 - span(u, 3.5, 3.8)), free = 1 - there, begin = 1 - (1 - on) ** 3, view = span(u, 1.45, 1.95) * (1 - span(u, 2.17, 2.4)); // the lines are gone before the reader walks into them
      room.set({ apart: 1 - span(u, 3.38, 3.72), sway: Math.max(0, 1 - span(u, 1.9, 2.5)), thread: 1 - 0.75 * span(u, 2.4, 2.72) - 0.25 * span(u, 3.3, 3.5), view, t: clock });
      // the picture keeps clear of the words: to the right of them, or above
      const x = wide ? mix(mix(0.66, 0.38, span(u, 0.7, 1.4)), 0.22, span(u, 1.4, 1.8)) : -0.14 * span(u, 1.4, 1.8), back = span(u, 2.2, 2.7);
      room.shift(wide ? mix(x, 0.38, back) : x * (1 - back), wide ? 0.02 : 0.36);
      room.walk(way(u, 1) * (wide || u < 1.2 || u > 2.7 ? 1 : 0.86) + (px * 0.09 + Math.sin(clock * 0.22) * 0.05) * free + (1 - begin) * 0.5, way(u, 2) - py * 0.04 * free, way(u, 3) * (wide || u < 1.2 || u > 2.7 ? 1 : 1.06) + (1 - begin) * 5, way(u, 4), way(u, 5), span(u, 2.2, 2.5));
      room.draw();
      cv.style.opacity = begin.toFixed(3);
    };

    if (!detectWebGL()) box.dataset.flat = "1";
    else import("./pieces").then((k) => {
      if (off) return;
      const made = k.makePieces(cv);
      if (!made) { box.dataset.flat = "1"; return; }
      made.theme(night());
      room = made;
      fit();
    }).catch(() => { box.dataset.flat = "1"; });
    const theme = new MutationObserver(() => room?.theme(night()));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const stop = playScene({ track: el, view: box, measure, draw, top: 0.16 });
    return () => { off = true; stop(); theme.disconnect(); box.removeEventListener("pointermove", move); room?.free(); };
  }, []);

  return (
    <section ref={track} data-hero data-ambient="0" data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.flat} aria-hidden>
          <svg viewBox={`${MARK_BOX.x} ${MARK_BOX.y} ${MARK_BOX.w} ${MARK_BOX.h}`} className={own.mark}>{MARK_POLYS.map((p, i) => <polygon key={i} points={p.map((q) => q.join(",")).join(" ")} />)}</svg>
        </div>
        <canvas ref={canvas} className={styles.canvas} aria-hidden />
        <div data-intro className={styles.intro}>{children}</div>
        <ol className={styles.steps} aria-label="How we get to know a business">
          {STEPS.map((s) => (
            <li key={s.head} data-step><h2 className="t-display">{s.head}</h2><p className="t-lead">{s.line}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
