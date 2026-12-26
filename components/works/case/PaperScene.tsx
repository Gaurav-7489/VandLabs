"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { clamp, fade, lineEnd, mix, playScene, span } from "@/lib/scene";
import styles from "./PaperScene.module.css";

const SCREENS = 4.2;

type Pose = [x: number, y: number, z: number, rx: number, ry: number, rz: number, size: number];

/* The papers of the client's own site. `size` in sheet widths; `loose`: where it floats at first (share of the view,
   depth, turns); `pile`: which of the six it belongs to; `lie`: how it lies there. */
const PAPERS = [
  { src: "form", w: 630, h: 891, size: 1, pile: 0, loose: [0.8, 0.27, 120, 24, -26, 18], lie: [0.05, -0.06, 5] },
  { src: "letter", w: 630, h: 891, size: 1, pile: 0, loose: [0.68, 0.72, -120, 38, 20, -34], lie: [-0.1, 0.02, -7] },
  { src: "card", w: 690, h: 435, size: 0.98, pile: 0, loose: [0.53, 0.2, 60, -26, 30, -14], lie: [0.12, 0.3, 4] },
  { src: "passport", w: 510, h: 726, size: 0.74, pile: 0, loose: [0.6, 0.45, 220, -14, 28, -16], lie: [-0.16, 0.2, -11] },
  { src: "letter", w: 630, h: 891, size: 1, pile: 1, loose: [0.43, 0.06, -260, 40, -30, 46], lie: [0.05, 0, 6] },
  { src: "card", w: 690, h: 435, size: 1.02, pile: 1, loose: [0.94, 0.5, 40, 22, 34, 24], lie: [-0.03, 0.12, -6] },
  { src: "declaration", w: 630, h: 891, size: 1, pile: 2, loose: [0.86, 0.86, 100, -30, -24, 30], lie: [0.16, 0.02, 8] },
  { src: "certificate", w: 840, h: 594, size: 1.24, pile: 2, loose: [0.31, 0.27, 80, 18, -34, -20], lie: [-0.03, 0.06, -4] },
  { src: "form", w: 630, h: 891, size: 1, pile: 3, loose: [0.97, 0.2, -80, 30, 26, -26], lie: [0.05, -0.03, 6] },
  { src: "envelope", w: 720, h: 463, size: 1.12, pile: 3, loose: [0.56, 0.93, 40, 26, -36, 12], lie: [-0.03, 0.16, -5] },
  { src: "checklist", w: 630, h: 891, size: 1, pile: 4, loose: [0.12, 0.44, -40, -34, -28, 22], lie: [0.02, -0.14, 4] },
  { src: "folder", w: 930, h: 715, size: 1.24, pile: 4, loose: [0.78, 0.55, -160, 32, 18, -10], lie: [0, 0.14, -3] },
  { src: "note", w: 510, h: 510, size: 0.8, pile: 5, loose: [0.4, 0.52, 140, -28, 32, 28], lie: [-0.2, 0.18, -8] },
  { src: "letter", w: 630, h: 891, size: 1, pile: 5, loose: [0.24, 0.5, -240, 36, 24, -40], lie: [0.08, -0.04, 5] },
] as const;

const SERVICES = ["Passport Services", "e-OCI Services", "Attestation, Affidavits & Declarations", "Indian Visa Documentation", "Family Documentation", "New in Germany"];

const STEPS = [
  { word: "Sorted", line: "Everything they help with fits into six services, each with a plain name.", at: [0.72, 1.55] },
  { word: "Checked", line: "Every case becomes one short list: the form, the photo, the documents. Nothing goes out until each is ticked.", at: [1.95, 2.85] },
  { word: "Shown", line: "Their homepage opens on that finished case, so people see where they will end up before they start.", at: [3.4, 99] },
];

/* Where the finished case sits in the homepage: left, top, width, height in its own pixels. */
const SITE = {
  wide: { w: 1440, h: 900, from: 0, booklet: [876, 248, 184, 209], card: [1036, 237, 304, 255], appt: [880, 453, 188, 64], chip: [1094, 540, 228, 34] },
  tall: { w: 390, h: 600, from: 489, booklet: [12, 730, 146, 188], card: [138, 719, 234, 255], appt: [18, 917, 188, 64], chip: [130, 996, 228, 34] },
};

/** Papers from everywhere are sorted, checked off, and become the picture on SimplYes' real homepage. */
export function PaperScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current, view = stage.current;
    if (!el || !view || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = (s: string) => Array.from(view.querySelectorAll<HTMLElement>(s));
    const papers = all("[data-paper]"), names = all("[data-name]"), steps = all("[data-step]");
    const [intro] = all("[data-intro]"), [site] = all("[data-site]");
    const [booklet] = all("[data-piece=booklet]"), [card] = all("[data-piece=card]"), [appt] = all("[data-piece=appt]"), [chip] = all("[data-piece=chip]");
    const rows = card.querySelector<HTMLElement>("img")!;
    let w = 1, h = 1, wide = true, S = 1, beside = 0, clock = 0;
    let near = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    const look = (e: PointerEvent) => { near = { x: e.clientX / w - 0.5, y: e.clientY / h - 0.5 }; };
    if (window.matchMedia("(hover: hover)").matches) view.addEventListener("pointermove", look, { passive: true });

    const stop = playScene({
      track: el,
      view,
      measure: (width, height) => {
        w = width;
        h = height;
        wide = w > h;
        S = wide ? Math.min(w * 0.135, h * 0.235, (h * 0.43 - 46) / 1.83) : Math.min(w * 0.27, h * 0.125);
        beside = lineEnd(view, steps[2].querySelectorAll<HTMLElement>("h2, p")) + Math.min(56, w * 0.03);
        papers.forEach((n, i) => {
          n.style.width = `${(S * PAPERS[i].size).toFixed(1)}px`;
          n.style.fontSize = `${(S / 25).toFixed(2)}px`;
        });
      },
      draw: (at, dt) => {
        const u = at * SCREENS;
        clock += dt;
        lean.x += (near.x - lean.x) * Math.min(1, dt * 3);
        lean.y += (near.y - lean.y) * Math.min(1, dt * 3);
        const pile = (i: number): [number, number] => wide ? [w * (0.49 + 0.195 * (i % 3)), h * (i < 3 ? 0.27 : 0.7)] : [w * (i % 2 ? 0.73 : 0.27), h * (0.185 + 0.21 * Math.floor(i / 2))];
        const loose = 1 - span(u, 0.35, 1.1);

        // the case that gets checked, and where it ends up on the page
        const cw = wide ? Math.min(w * 0.3, h * 0.5) : Math.min(w * 0.7, h * 0.36);
        const cx = wide ? w * 0.72 : w * 0.56, cy = wide ? h * 0.47 : h * 0.34;
        const s = wide ? SITE.wide : SITE.tall;
        const side = Math.max(w * 0.045, (w - 1600) / 2 + 80);
        const fw = wide ? Math.min(w * 0.58, h * 1.16, w - side - beside) : Math.min(w - 40, h * 0.36), k = fw / s.w, fh = s.h * k;
        const fx = wide ? w - side - fw : (w - fw) / 2, fy = wide ? (h - fh) / 2 + 20 : 82;
        const home = span(u, 2.85, 3.4);
        const spot = (p: readonly number[], x: number, y: number, width: number) => {
          const r = width / p[2];
          return { x: mix(x, fx + p[0] * k, home), y: mix(y, fy + (p[1] - s.from) * k, home), r: mix(r, k, home) };
        };

        const drop = [span(u, 2.0, 2.25), span(u, 2.38, 2.63), span(u, 2.19, 2.44)]; // form, documents, photo
        papers.forEach((n, i) => {
          const p = PAPERS[i], [px, py] = pile(p.pile), l = p.loose;
          const t = span(u, 0.38 + (i % 7) * 0.05, 1 + (i % 7) * 0.05);
          const sway = (1 - t) * 1;
          const from: Pose = [w * l[0] + lean.x * l[2] * 0.3, h * (wide ? l[1] : 0.2 + l[1] * 0.42) + lean.y * l[2] * 0.3 + Math.sin(clock * 0.6 + i * 1.7) * 9, l[2], l[3] + Math.sin(clock * 0.5 + i) * 5, l[4] + Math.cos(clock * 0.45 + i * 2) * 6, l[5], 1];
          const to: Pose = [px + p.lie[0] * S, py + p.lie[1] * S, i, 0, 0, p.lie[2], wide ? 0.9 : 0.74];
          let c = from.map((v, q) => mix(v, to[q], t)) as Pose;
          c[1] -= Math.sin(t * Math.PI) * h * 0.07 * sway;
          let see = 1;
          if (p.pile) {
            const off = span(u, 1.5 + (p.pile % 3) * 0.04, 1.86 + (p.pile % 3) * 0.04);
            c[1] += off * h * 0.12;
            c[6] *= 1 - off * 0.3;
            see = 1 - off;
          } else {
            // this pile comes forward; its papers go into the card, its passport stays beside it
            const come = span(u, 1.55, 1.98);
            const aside: Pose = [cx - cw * (i === 3 ? 0.6 : 0.95), cy + (i === 3 ? -cw * 0.02 : (i - 1) * S * 0.5), i, 0, 0, i === 3 ? -9 : p.lie[2] * 2, 1];
            if (i !== 3) aside[0] = wide ? cx + cw * [-0.86, 0.6, -0.9][i] : cx + cw * [-0.55, 0.45, -0.5][i];
            if (i !== 3) aside[1] = cy + cw * (wide ? [-0.62, 0.74, 0.52] : [-0.95, 0.95, 0.9])[i];
            c = c.map((v, q) => mix(v, aside[q], come)) as Pose;
            if (i < 3) {
              const into = drop[i];
              const row = cy + cw * 0.84 * ([0.4, 0.69, 0.54][i] - 0.5);
              c = [mix(c[0], cx - cw * 0.42, into), mix(c[1], row, into), c[2] + 40 * Math.sin(into * Math.PI), 0, 0, mix(c[5], 0, into), mix(c[6], 0.12, into)];
              see = 1 - span(into, 0.8, 1);
            } else see = 1 - span(u, 1.78, 1.98);
          }
          n.style.opacity = see.toFixed(3);
          n.style.transform = `translate(-50%,-50%) translate3d(${c[0].toFixed(1)}px,${c[1].toFixed(1)}px,${c[2].toFixed(1)}px) rotateX(${c[3].toFixed(2)}deg) rotateY(${c[4].toFixed(2)}deg) rotateZ(${c[5].toFixed(2)}deg) scale(${c[6].toFixed(4)})`;
        });
        names.forEach((n, i) => {
          const [px, py] = pile(i), t = span(u, 1.02 + i * 0.03, 1.2 + i * 0.03) * (1 - span(u, 1.45, 1.62));
          n.style.opacity = t.toFixed(3);
          n.style.transform = `translate(-50%,0) translate(${px.toFixed(1)}px,${(py + S * (wide ? 0.88 : 0.74)).toFixed(1)}px)`;
        });

        const b = spot(s.booklet, cx - cw * 0.98, cy - cw * 0.42, cw * 0.62), c = spot(s.card, cx - cw / 2, cy - cw * 0.42, cw);
        const show = span(u, 1.72, 1.98);
        booklet.style.cssText = `width:${s.booklet[2]}px;opacity:${show};transform:translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) scale(${b.r.toFixed(4)})`;
        card.style.cssText = `width:${s.card[2]}px;opacity:${show};transform:translate(${c.x.toFixed(1)}px,${(c.y + (1 - show) * 40).toFixed(1)}px) scale(${c.r.toFixed(4)})`;
        rows.style.clipPath = `inset(0 0 ${(100 - 31 - 15.5 * span(drop[0], 0.75, 1) - 14.5 * span(drop[2], 0.75, 1) - 15 * span(drop[1], 0.75, 1) - 24 * span(u, 2.68, 2.84)).toFixed(1)}% 0)`;
        [[appt, s.appt, 3.3], [chip, s.chip, 3.42]].forEach(([n, p, a]) => {
          const t = span(u, a as number, (a as number) + 0.22), q = p as number[];
          (n as HTMLElement).style.cssText = `width:${q[2]}px;opacity:${t};transform:translate(${(fx + q[0] * k).toFixed(1)}px,${(fy + (q[1] - s.from) * k + (1 - t) * 24).toFixed(1)}px) scale(${k.toFixed(4)})`;
        });
        const m = 46 * (1 - home);
        site.style.cssText = `left:${fx.toFixed(1)}px;top:${fy.toFixed(1)}px;width:${fw.toFixed(1)}px;height:${fh.toFixed(1)}px;opacity:${clamp(home * 2.4)};clip-path:inset(${m}% ${m * 0.4}% ${m}% ${m * 1.4}% round 12px)`;

        const gone = span(u, 0.08, 0.42);
        fade(intro, 1 - gone);
        intro.style.transform = `translateY(${(-gone * h * 0.08).toFixed(1)}px)`;
        steps.forEach((n, i) => {
          const [a, z] = STEPS[i].at;
          const come = span(u, a, a + 0.18), go = span(u, z, z + 0.16);
          fade(n, come * (1 - go));
          n.style.transform = `translateY(${((1 - come) * 34 - go * 24).toFixed(1)}px)`;
        });
        view.style.setProperty("--loose", loose.toFixed(3));
      },
      top: 0.24,
    });
    return () => {
      stop();
      view.removeEventListener("pointermove", look);
    };
  }, []);

  return (
    <section ref={track} data-hero data-pin="" data-ambient="0" aria-labelledby="case-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div data-site className={styles.site} aria-hidden>
          <Image src="/images/work/simplyes/site-bare.webp" alt="" fill sizes="60vw" className={styles.bare} loading="eager" />
          <Image src="/images/work/simplyes/site-bare-m.webp" alt="" fill sizes="390px" className={styles.bareTall} loading="eager" />
        </div>
        <div className={styles.air} aria-hidden>
          {PAPERS.map((p, i) => (
            <div key={i} data-paper data-kind={p.src} className={styles.paper}>
              <Image src={`/images/work/simplyes-papers/${p.src}.webp`} alt="" width={p.w} height={p.h} sizes="(min-width: 900px) 18vw, 30vw" loading="eager" draggable={false} />
            </div>
          ))}
        </div>
        <ul className={styles.names} aria-label="The six services">
          {SERVICES.map((s) => <li key={s} data-name>{s}</li>)}
        </ul>
        <div className={styles.case} aria-hidden>
          <Image data-piece="booklet" src="/images/work/simplyes/hv-booklet.webp" alt="" width={370} height={422} loading="eager" />
          <div data-piece="card" className={styles.card}>
            <Image src="/images/work/simplyes/hv-card.webp" alt="" width={608} height={512} loading="eager" />
          </div>
          <Image data-piece="appt" src="/images/work/simplyes/hv-appt.webp" alt="" width={376} height={128} loading="eager" />
          <Image data-piece="chip" src="/images/work/simplyes/hv-chip.webp" alt="" width={458} height={70} loading="eager" />
        </div>
        <div data-intro className={styles.intro}>{children}</div>
        <ol className={styles.steps}>
          {STEPS.map((s) => (
            <li key={s.word} data-step className={styles.step}>
              <h2 className="t-display">{s.word}</h2>
              <p className="t-lead">{s.line}</p>
            </li>
          ))}
        </ol>
        {/* read as a page, the scene is its last picture */}
        <Image src="/images/work/simplyes/site.webp" alt="The SimplYes homepage" width={1920} height={1200} sizes="100vw" loading="lazy" className={styles.plain} />
      </div>
    </section>
  );
}
