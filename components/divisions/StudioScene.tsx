"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MARK_BOX, MARK_POLYS } from "@/lib/mark";
import { principles } from "@/lib/content";
import { detectWebGL } from "@/lib/hooks";
import { clamp, fade, mix, playScene, span } from "@/lib/scene";
import type { Paper } from "@/components/paper/paper";
import styles from "./StudioScene.module.css";

const SCREENS = 5.4;
const STEPS = [
  { head: "It starts with an empty page.", line: principles[0], at: [0.5, 1.12] },
  { head: "Then it gets an order.", line: "What comes first, what can wait, and what can go.", at: [1.3, 1.92] },
  { head: "Then it gets a face.", line: "Type, color and pictures that belong to you and nobody else.", at: [2.1, 2.72] },
  { head: "And then it has to fly.", line: "A page is finished when it works without us in the room.", at: [2.95, 4.05] },
  { head: "Off our table, into the world.", line: "Identities, websites and digital products.", at: [4.3, 99] },
];

/** The sheet, printed in three layers: the grid, the type, and the red. */
function drawing() {
  const c = document.createElement("canvas"), S = 128;
  c.width = 8.5 * S;
  c.height = 11 * S;
  const g = c.getContext("2d")!, face = getComputedStyle(document.body).fontFamily, m = 0.62 * S, w = c.width - m * 2;
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "lighter";
  g.strokeStyle = "#f00";
  g.lineWidth = 2;
  const col = (w + 24) / 6;
  for (let i = 0; i < 6; i++) g.strokeRect(m + i * col, 0, col - 24, c.height);
  for (let i = 0; i <= 10; i++) { const y = m + (i * (c.height - m * 2)) / 10; g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }
  g.fillStyle = "#0f0";
  g.font = `600 ${2 * S}px ${face}`;
  if ("letterSpacing" in g) g.letterSpacing = `${-0.13 * S}px`;
  g.fillText("Make it", m - 8, m + 1.5 * S);
  g.fillText("clear.", m - 8, m + 3.35 * S);
  if ("letterSpacing" in g) g.letterSpacing = `${-0.004 * S}px`;
  g.font = `480 ${0.235 * S}px ${face}`;
  principles.slice(1, 3).forEach((t, i) => {
    let line = "", y = m + 4.25 * S;
    const x = m + i * 3 * col;
    t.split(" ").forEach((word) => {
      if (g.measureText(line + word).width > col * 2.7) { g.fillText(line, x, y); line = ""; y += 0.34 * S; }
      line += word + " ";
    });
    g.fillText(line, x, y);
  });
  // our mark, as large as the page allows
  g.fillStyle = "#00f";
  const k = (w * 0.94) / MARK_BOX.w;
  g.setTransform(k, 0, 0, k, m - MARK_BOX.x * k, c.height - m - (MARK_BOX.y + MARK_BOX.h) * k + 0.42 * S);
  MARK_POLYS.forEach((p) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); });
  return c;
}

/** One sheet of paper: blank, ruled, printed, folded, and gone. */
export function StudioScene({ children, picture }: { children: ReactNode; picture: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = track.current, view = stage.current, cv = canvas.current;
    if (!el || !view || !cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [intro] = view.querySelectorAll<HTMLElement>("[data-intro]"), steps = Array.from(view.querySelectorAll<HTMLElement>("[data-step]"));
    const night = () => !document.documentElement.classList.contains("light");
    let paper: Paper | null = null, kit: typeof import("@/components/paper/paper") | null = null, path: InstanceType<typeof import("three").CatmullRomCurve3> | null = null;
    let w = 1, h = 1, wide = true, off = false, clock = 0, on = 0, px = 0, py = 0;
    const mouse = { x: 0, y: 0 };
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") { mouse.x = (e.clientX / w) * 2 - 1; mouse.y = (e.clientY / h) * 2 - 1; } };
    view.addEventListener("pointermove", move, { passive: true });

    /* in units of the scene: 16 high, as wide as the screen allows */
    const place = () => {
      const half = (8 * w) / h;
      return wide ? { x: Math.min(half * 0.44, half - 5.4), y: -0.15, s: 1.02 } : { x: 0, y: 3.35, s: Math.min(0.66, (half * 1.55) / 8.5) };
    };
    const lay = () => {
      if (!paper || !kit) return;
      paper.size(w, h);
      const { x, y } = place(), r = (8 * w) / h, V = (a: number, b: number, c: number) => new kit!.THREE.Vector3(a, b, c);
      path = new kit.THREE.CatmullRomCurve3(
        wide
          ? [V(x, y, 1), V(x - 0.5, 3.6, 1.5), V(x - 3.6, 6.3, 0.5), V(-r * 0.4, 5.4, -3), V(-r * 1.04, 1.8, -4), V(-r * 1.05, -4.6, -3), V(-r * 0.74, -8, -2), V(-r * 0.18, -7.9, -0.5), V(r * 0.34, -5.9, 1), V(r * 0.7, -2.2, 2), V(r * 0.72, 2.6, 0), V(r * 0.4, 4, -4), V(r * 0.18, 1.6, -7), V(r * 0.5, -1, -9), V(r * 1.7, 4.4, -15)]
          : [V(x, y, 1), V(x - 0.4, 5.2, 1.5), V(-r * 0.5, 6.9, 0), V(-r * 0.98, 5, -2), V(-r * 0.8, 1.4, -1), V(0, -0.5, 1), V(r * 0.75, 1.4, 2), V(r * 0.8, 4.6, 0), V(r * 0.1, 5.7, -4), V(-r * 0.35, 3.9, -7), V(r * 0.1, 2.2, -9), V(r * 2.1, 5.8, -15)],
        false, "centripetal",
      );
      paper.way(path, wide ? 0.035 : 0.03);
    };
    const measure = (width: number, height: number) => { w = width; h = height; wide = w > h; lay(); };
    const draw = (at: number, dt: number) => {
      const u = at * SCREENS;
      clock += dt;
      const out = span(u, 0.12, 0.42);
      fade(intro, 1 - out);
      intro.style.transform = `translateY(${(-out * h * 0.08).toFixed(1)}px)`;
      steps.forEach((n, i) => {
        const [a, b] = STEPS[i].at, come = span(u, a, a + 0.16), go = span(u, b, b + 0.14);
        fade(n, come * (1 - go));
        n.style.transform = `translateY(${((1 - come) * 30 - go * 24).toFixed(1)}px)`;
      });
      if (!paper || !kit || !path) return;
      on = Math.min(1, on + dt * 1.2);
      px += (mouse.x - px) * Math.min(1, dt * 4);
      py += (mouse.y - py) * Math.min(1, dt * 4);
      const p = place(), arrive = 1 - (1 - on) ** 3;
      paper.show({ lines: span(u, 1.16, 1.55) * (1 - 0.75 * span(u, 1.98, 2.4)), type: span(u, 1.42, 1.98), art: span(u, 1.98, 2.5) });
      const folds = { corners: span(u, 2.8, 3.1), sides: span(u, 3.08, 3.38), keel: span(u, 3.36, 3.66), wings: span(u, 3.5, 3.86) };
      paper.fold(folds, 0.16 * (1 - span(u, 2.5, 2.8)) * (0.6 + 0.4 * (1 - span(u, 0.9, 1.3))), clock);
      const near = span(u, 0.1, 1), tip = span(u, 3.3, 3.85), gone = clamp((u - 3.92) / 1.3);
      if (gone <= 0) {
        paper.pose({
          x: p.x, y: p.y - (1 - arrive) * 3, z: mix(-3.5, 0, near),
          rx: mix(-0.42, -0.16, near) - py * 0.07 - tip * 0.62 + (1 - arrive) * 0.5, ry: mix(-0.62, -0.24, near) * (1 - tip) + px * 0.12 + tip * 0.3, rz: mix(0.16, 0.05, near) + tip * 0.42, scale: p.s * mix(1, 0.86, tip),
        });
        paper.trail(0, 0);
      } else {
        // out of the hand and onto its way
        const t = clamp(gone * gone * (1.6 - 0.6 * gone)), q = paper.sheet.quaternion.clone(), join = span(gone, 0, 0.2), s = p.s * mix(0.86, wide ? 0.42 : 0.5, span(gone, 0, 0.4));
        paper.pose({ x: p.x, y: p.y, rx: -0.16 - py * 0.07 - 0.62, ry: px * 0.12 + 0.3, rz: 0.47 });
        q.copy(paper.sheet.quaternion);
        kit.fly(paper, path, t, new kit.THREE.Vector3(0.1, mix(0.1, 1, span(gone, 0.15, 0.5)), mix(1, 0.55, span(gone, 0.15, 0.5))), s);
        paper.sheet.quaternion.slerpQuaternions(q, paper.sheet.quaternion.clone(), join);
        paper.trail(0, Math.max(0, t - 0.012 - 0.02 * s));
      }
      cv.style.opacity = arrive.toFixed(3);
      paper.draw();
    };

    if (!detectWebGL()) view.dataset.flat = "1";
    else import("@/components/paper/paper").then(async (k) => {
      await document.fonts.load(`600 40px ${getComputedStyle(document.body).fontFamily}`).catch(() => []);
      if (off) return;
      const made = k.makePaper(cv, night());
      if (!made) { view.dataset.flat = "1"; return; }
      kit = k;
      paper = made;
      paper.print(drawing());
      lay();
    }).catch(() => { view.dataset.flat = "1"; });
    const theme = new MutationObserver(() => paper?.theme(night()));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const stop = playScene({ track: el, view, measure, draw, top: 0.18 });
    return () => { off = true; stop(); theme.disconnect(); view.removeEventListener("pointermove", move); paper?.free(); };
  }, []);

  return (
    <section ref={track} data-hero data-ambient="0" data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.flat}>{picture}</div>
        <canvas ref={canvas} className={styles.canvas} aria-hidden />
        <div data-intro className={styles.intro}>{children}</div>
        <ol className={styles.steps} aria-label="How a project comes to life">
          {STEPS.map((s) => (
            <li key={s.head} data-step><h2 className="t-display">{s.head}</h2><p className="t-lead">{s.line}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
