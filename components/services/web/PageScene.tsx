"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { fade, heights, lineEnd, mix, playScene, span } from "@/lib/scene";
import { MiniSite } from "./MiniSite";
import styles from "./PageScene.module.css";

const SCREENS = 4.4;
const LAYERS = [
  { layer: "plan", word: "Structure", line: "What comes first, second and third. Decided before anything is drawn." },
  { layer: "look", word: "Design", line: "Color, type and pictures that feel like the business behind them." },
  { layer: "words", word: "Content", line: "Few words, in the right place. Your own team can change them." },
  { layer: "code", word: "Engineering", line: "Clean code, so phones, search engines and screen readers all understand it." },
] as const;

/** One small website, taken apart into the four things it is made of, and put together again. */
export function PageScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current, view = stage.current;
    if (!el || !view || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = (q: string) => Array.from(view.querySelectorAll<HTMLElement>(q));
    const [intro] = all("[data-intro]"), [group] = all("[data-group]"), planes = all("[data-plane]"), steps = all("[data-step]"), [whole] = all("[data-whole]");
    let w = 1, h = 1, wide = true, W = 1, H = 1, k0 = 1, k1 = 1, cx1 = 0, cy1 = 0, turn = 0, near = 0, lean = 0;
    const look = (e: PointerEvent) => { near = e.clientX / w - 0.5; };
    if (window.matchMedia("(hover: hover)").matches) view.addEventListener("pointermove", look, { passive: true });
    const stop = playScene({
      track: el,
      view,
      measure: (width, height) => {
        w = width;
        h = height;
        wide = w > h;
        // the page is laid out at the size it is made for, and shown as large as there is room
        W = wide ? 1240 : 390;
        H = wide ? 775 : 640;
        k0 = wide ? Math.min(w * 0.455, h * 0.98) / W : Math.min((w * 0.66) / W, (h * 0.45) / H);
        const at = heights(view);
        // while the title stands there, only the space beside it, or above it, is free
        const from = lineEnd(view, view.querySelectorAll<HTMLElement>("h1")) + Math.min(44, w * 0.025), free = w - 12 - from;
        k1 = wide ? Math.min(k0, free / W / 1.02) : Math.min(k0, (at.title - at.crumbs - 16) / H / 1.05);
        cx1 = Math.max(w * 0.735, from + W * k1 * 0.47);
        cy1 = (at.title + at.crumbs) / 2;
        group.style.width = `${W}px`;
        group.style.height = `${H}px`;
      },
      draw: (at, dt) => {
        const u = at * SCREENS;
        lean += (near - lean) * Math.min(1, dt * 3);
        turn += dt * 26;
        const apart = span(u, 0.35, 0.95) * (1 - span(u, 3.35, 3.95));
        const end = span(u, 3.4, 4.05);
        const began = span(u, 0.1, 0.5); // the title has gone, so there is room
        const gap = W * (wide ? 0.27 : 0.36);
        const cx = wide ? mix(mix(cx1, w * 0.735, began), w * 0.5, end) : w * 0.5, cy = wide ? h * mix(0.52, 0.5, end) : mix(mix(cy1, h * 0.355, began), h * 0.44, end);
        const grow = wide ? mix(mix(k1, k0, began) * mix(1, 0.84, apart), Math.min((w * 0.82) / W, (h * 0.8) / H), end) : mix(mix(k1, k0, began) * mix(1, 0.86, apart), Math.min((w * 0.8) / W, (h * 0.68) / H), end);
        const ry = mix(mix(-17, -42, apart), 0, end) + lean * 9 * (1 - end), rx = mix(mix(7, 9, apart), 0, end);
        group.style.transform = `translate(${(cx - W / 2).toFixed(1)}px,${(cy - H / 2).toFixed(1)}px) scale3d(${grow.toFixed(4)},${grow.toFixed(4)},${grow.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        group.style.setProperty("--turn", turn.toFixed(1));
        const on = (u - 0.95) / 0.6; // which plane is looked at: 0 to 3
        planes.forEach((n, i) => {
          const lit = 1 - Math.min(1, Math.max(0, Math.abs(on - 0.5 - i) - 0.4) * 5);
          const z = (i - 1.5) * gap * apart + lit * apart * W * 0.06;
          n.style.transform = `translateZ(${z.toFixed(1)}px)`;
          n.style.opacity = (span(apart, 0, 0.3) * mix(1, mix(0.13, 1, lit), span(u, 0.85, 1.05) * (1 - span(u, 3.2, 3.4)))).toFixed(3);
        });
        whole.style.opacity = (1 - span(apart, 0.02, 0.32)).toFixed(3);
        const gone = span(u, 0.12, 0.48);
        fade(intro, 1 - gone);
        intro.style.transform = `translateY(${(-gone * h * 0.08).toFixed(1)}px)`;
        steps.forEach((n, i) => {
          const a = 0.93 + i * 0.6, come = span(u, a, a + 0.14), go = span(u, a + 0.5, a + 0.62);
          fade(n, come * (1 - go));
          n.style.transform = `translateY(${((1 - come) * 34 - go * 26).toFixed(1)}px)`;
        });
      },
      top: 0.24,
    });
    return () => {
      stop();
      view.removeEventListener("pointermove", look);
    };
  }, []);

  return (
    <section ref={track} data-hero data-calm data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.space} aria-hidden>
          <div data-group className={styles.group}>
            {LAYERS.map((l) => (
              <div key={l.layer} data-plane className={styles.plane}><MiniSite layer={l.layer} /></div>
            ))}
            <div data-whole className={`${styles.plane} ${styles.whole}`}><MiniSite /></div>
          </div>
        </div>
        <div data-intro className={styles.intro}>{children}</div>
        <ol className={styles.steps} aria-label="What a page is made of">
          {LAYERS.map((l) => (
            <li key={l.word} data-step className={styles.step}>
              <h2 className="t-display">{l.word}</h2>
              <p className="t-lead">{l.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
