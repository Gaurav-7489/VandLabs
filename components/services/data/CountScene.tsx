"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { fade, heights, mix, playScene, span } from "@/lib/scene";
import { makeMarbles } from "./marbles";
import { DAYS, ORDERS, count } from "./orders";
import styles from "./CountScene.module.css";

const SCREENS = 5;
const N = ORDERS.length;
const ALL = count(() => true), PAID = count((o) => o.paid), LEFT = count((o) => o.left), BOTH = count((o) => o.paid && o.left);
const BY_DAY = DAYS.map((_, d) => count((o) => o.day === d && o.paid && o.left));
const BEST = BY_DAY.indexOf(Math.max(...BY_DAY));
const STEPS = [
  { head: `Sales says ${ALL}.`, line: "Everything that was ordered." },
  { head: `Finance says ${PAID}.`, line: "Everything that has been paid." },
  { head: `The warehouse says ${LEFT}.`, line: "Everything that has left the building." },
  { head: "All three are right.", line: "They count different things, and nobody ever wrote down which." },
  { head: "So we agree on one.", line: "An order counts when it is paid and has left." },
  { head: `${BOTH}.\nFor everyone.`, line: `And at a glance you see that ${DAYS[BEST]} was the strongest day.` },
];
/* when the marbles set off for each picture */
const FROM = [0.42, 1.14, 1.74, 2.34, 3.14, 3.74];

// who counts an order: finance only, both, the warehouse only, nobody but sales
const group = (i: number) => (ORDERS[i].paid ? (ORDERS[i].left ? 1 : 0) : ORDERS[i].left ? 2 : 3);
const ranked = ORDERS.map((_, i) => i).sort((a, b) => [1, 0, 2, 3][group(a)] - [1, 0, 2, 3][group(b)] || a - b);
const inGroup = ORDERS.map((_, i) => ORDERS.slice(0, i).filter((__, j) => group(j) === group(i)).length);
const SIZES = [0, 1, 2, 3].map((g) => ORDERS.filter((_, i) => group(i) === g).length);
const inDay = ORDERS.map((o, i) => ORDERS.slice(0, i).filter((p, j) => p.day === o.day && group(j) === 1).length);
const rand = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Sixty marbles, one for each order of a week. Three teams count them, and get three numbers. */
export function CountScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = track.current, view = stage.current, cv = canvas.current;
    if (!el || !view || !cv) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const all = (q: string) => Array.from(view.querySelectorAll<HTMLElement>(q));
    const [intro] = all("[data-intro]"), steps = all("[data-step]"), days = all("[data-day]"), [label] = all("[data-label]");
    const M = makeMarbles(cv, N), g = M.ctx, face = getComputedStyle(view).fontFamily;
    let w = 1, h = 1, wide = true, clock = 0, now = "", line = "";
    type Rect = [number, number, number, number];
    let R = 10, P = 25, cells: [number, number][] = [], hulls: Rect[] = [], core: Rect = [0, 0, 0, 0], air = [0, 1], base = 0, colX: number[] = [], rDay = 10;

    const measure = (width: number, height: number) => {
      w = width;
      h = height;
      wide = w > h;
      M.size(w, h);
      // the three teams around the same orders
      const rows = 4, cols = SIZES.map((s) => Math.ceil(s / rows)), long = cols.reduce((a, b) => a + b, 0) + 2.7;
      P = wide ? Math.min((w * 0.56) / long, h * 0.12) : Math.min((h * 0.5) / long, w * 0.13);
      R = P / 2.5;
      const across = rows * P, along = long * P;
      const x0 = still ? (w - along) / 2 : wide ? w * 0.955 - along - P * 0.8 : w * 0.3 - across / 2, y0 = wide ? h * 0.45 - across / 2 : h * 0.095 + P;
      const starts = cols.map((_, i) => cols.slice(0, i).reduce((a, b) => a + b, 0) + i * 0.9);
      cells = ORDERS.map((_, i) => {
        const k = group(i), a = (starts[k] + Math.floor(inGroup[i] / rows) + 0.5) * P, b = ((inGroup[i] % rows) + 0.5) * P;
        return wide ? [x0 + a, y0 + b] : [x0 + b, y0 + a];
      });
      const hull = (from: number, to: number, pad: number, side: number): Rect => {
        const a = starts[from] * P - pad, b = (starts[to] + cols[to]) * P + pad;
        return wide ? [x0 + a, y0 - side, b - a, across + side * 2] : [x0 - side, y0 + a, across + side * 2, b - a];
      };
      hulls = [hull(0, 3, P * 0.72, P * 1.5), hull(0, 1, P * 0.36, P * (wide ? 0.82 : 0.36)), hull(1, 2, P * 0.36, P * (wide ? 0.36 : 0.82))];
      core = hull(1, 1, P * 0.36, P * 0.36);
      // the week
      const left = still ? 0.04 * w : wide ? w * 0.42 : 20, right = still ? 0.96 * w : wide ? w * 0.955 : w - 20, slot = (right - left) / 7, top = Math.max(...BY_DAY);
      rDay = Math.min((h * (wide ? 0.62 : 0.42)) / (top * 2.12), (slot * 0.8) / 2, 30);
      const at = heights(view);
      air = wide || still ? [h * 0.12, h * 0.95] : [at.crumbs + 14, at.title - 14];
      base = wide || still ? h * (still ? 0.86 : 0.8) : Math.min(h * 0.555, (at.each[5] ?? h) - 48);
      colX = DAYS.map((_, d) => left + slot * (d + 0.5));
      days.forEach((n, d) => {
        n.style.transform = `translate(${colX[d].toFixed(1)}px,${(base + 14).toFixed(1)}px) translateX(-50%)`;
        (n.lastElementChild as HTMLElement).style.transform = `translate(-50%,${(-BY_DAY[d] * rDay * 2.12 - (wide ? 46 : 38)).toFixed(1)}px)`;
      });
      const css = getComputedStyle(view);
      now = css.getPropertyValue("--color-fg");
      line = css.getPropertyValue("--color-line-2");
    };

    const place = (i: number, k: number): [number, number, number, number, number] => {
      const G = group(i);
      if (k < 0) {
        const x = wide ? mix(0.44, 0.98, rand(i, 1)) : mix(0.02, 0.98, rand(i, 1)), y = mix(air[0], air[1], rand(i, 2));
        return [w * x + Math.sin(clock * 0.24 + i) * R * 1.4, y + Math.cos(clock * 0.2 + i * 1.7) * R * 1.4, R * mix(0.75, 1.5, rand(i, 3)), rand(i, 4) < 0.3 ? 1 : 0, 1];
      }
      if (k < 3) {
        const lit = k === 0 || (k === 1 ? ORDERS[i].paid : ORDERS[i].left), team = ranked.filter((j) => (k === 0 || (k === 1 ? ORDERS[j].paid : ORDERS[j].left)) === lit), at = team.indexOf(i);
        const cols = wide ? 10 : 8, p = wide ? Math.min(w * 0.052, h * 0.094) : Math.min(w * 0.108, h * 0.058), cx = wide ? w * 0.69 : w * 0.5, cy = wide ? h * 0.42 : h * 0.31, rows = Math.ceil(N / cols);
        const X = (c: number, of: number) => cx + (c - (of - 1) / 2) * p;
        if (lit) return [X(at % cols, cols), cy + (Math.floor(at / cols) - (rows - 1) / 2) * p, p * 0.42, 1, 1];
        const per = wide ? 10 : 9, line = Math.floor(at / per), of = Math.min(per, team.length - line * per); // the ones that are not counted lie below
        return [X(at % per, of) + (rand(i, 5) - 0.5) * p * 0.2, cy + (rows / 2 + 0.85 + line * 0.9) * p + (rand(i, 6) - 0.5) * p * 0.25, p * 0.36, 0, 0.9];
      }
      if (k < 5) return [...cells[i], R, k === 3 || G === 1 ? 1 : 0, k === 3 || G === 1 ? 1 : 0.4];
      if (G !== 1) return [cells[i][0], h * 1.15, R, 0, 0];
      return [colX[ORDERS[i].day], base - rDay * 1.02 - inDay[i] * rDay * 2.12, rDay, 1, 1];
    };

    const round = (r: Rect, q: number) => { g.beginPath(); g.roundRect(r[0], r[1], r[2], r[3], Math.min(q, r[2] / 2, r[3] / 2)); };
    const draw = (at: number, dt: number) => {
      const u = at * SCREENS;
      clock += dt;
      if (!still) {
        const out = span(u, 0.14, 0.44);
        fade(intro, 1 - out);
        intro.style.transform = `translateY(${(-out * h * 0.08).toFixed(1)}px)`;
        label.style.opacity = span(u, 0.5, 0.7).toFixed(3);
      }
      for (let i = 0; i < N; i++) {
        const lag = (i % 12) * 0.008 + (k0(u) === 5 ? inDay[i] * 0.012 : 0);
        M.aim(i, ...place(i, k0(u - lag)));
      }
      M.move(dt, u > FROM[5] ? 70 : 90);
      M.clear();

      // what each team counts, drawn around it
      const show = span(u, FROM[3] + 0.12, FROM[3] + 0.36) * (1 - span(u, FROM[5] - 0.02, FROM[5] + 0.16)), one = span(u, FROM[4] + 0.02, FROM[4] + 0.34);
      if (show > 0.01) {
        const names = [`Sales ${ALL}`, `Finance ${PAID}`, `Warehouse ${LEFT}`], size = wide ? Math.max(15, Math.min(24, P * 0.42)) : 15;
        g.lineWidth = 2;
        hulls.forEach((r, i) => {
          g.globalAlpha = show;
          g.strokeStyle = one > 0.5 ? getComputedStyle(view).getPropertyValue("--color-accent") : i ? now : line;
          round(r.map((v, j) => mix(v, core[j], one)) as Rect, P * 0.62);
          g.stroke();
          g.globalAlpha = show * (1 - span(one, 0, 0.3));
          g.fillStyle = now;
          g.font = `560 ${size}px ${face}`;
          g.textBaseline = "middle";
          if (wide) {
            const [tx, ty] = [[r[0] + 4, r[1] - size * 0.95], [r[0] + 6, r[1] - size * 0.72], [r[0] + r[2] - g.measureText(names[2]).width - 4, r[1] + r[3] + P * 0.46 + size * 0.75]][i];
            g.fillText(names[i], tx, ty);
          } else {
            const tx = hulls[0][0] + hulls[0][2] + 12, ty = [r[1] + r[3] - P, r[1] + P * 1.2, r[1] + r[3] - P * 2.1][i];
            g.fillText(names[i], tx, ty);
          }
        });
        g.globalAlpha = 1;
      }
      const week = still ? 1 : span(u, FROM[5] + 0.12, FROM[5] + 0.4);
      if (week > 0.01) {
        g.globalAlpha = week;
        g.strokeStyle = line;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(colX[0] - rDay * 1.6, base + 0.5);
        g.lineTo(mix(colX[0], colX[6] + rDay * 1.6, week), base + 0.5);
        g.stroke();
        g.globalAlpha = 1;
      }
      M.paint();
      days.forEach((n, d) => { n.style.opacity = (still ? 1 : span(u, FROM[5] + 0.2 + d * 0.02, FROM[5] + 0.42 + d * 0.02)).toFixed(3); });
      if (still) return;
      steps.forEach((n, i) => {
        const a = FROM[i] + 0.16, b = i < 5 ? FROM[i + 1] - 0.08 : 99, come = span(u, a, a + 0.14), go = span(u, b, b + 0.12);
        fade(n, come * (1 - go));
        n.style.transform = `translateY(${((1 - come) * 30 - go * 24).toFixed(1)}px)`;
      });
    };
    const k0 = (u: number) => { let k = -1; for (const f of FROM) if (u >= f) k++; return k; };

    if (still) {
      const once = () => { measure(cv.clientWidth, cv.clientHeight); draw(1, 0); };
      once();
      const ro = new ResizeObserver(once);
      ro.observe(cv);
      const theme = new MutationObserver(once);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => { ro.disconnect(); theme.disconnect(); };
    }
    const stop = playScene({ track: el, view, measure, draw, top: 0.2 });
    const theme = new MutationObserver(() => measure(w, h));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { stop(); theme.disconnect(); };
  }, []);

  return (
    <section ref={track} data-hero data-calm data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} aria-hidden />
        <ul className={styles.days} aria-label="Orders that count, by day">
          {DAYS.map((d, i) => <li key={d} data-day data-best={i === BEST ? "" : undefined}><span>{d.slice(0, 3)}<i>{d.slice(3)}</i></span> <b>{BY_DAY[i]}</b></li>)}
        </ul>
        <div data-intro className={styles.intro}>{children}</div>
        <ol className={styles.steps} aria-label="One week, counted three ways">
          {STEPS.map((s) => (
            <li key={s.head} data-step><h2 className="t-display">{s.head}</h2><p className="t-lead">{s.line}</p></li>
          ))}
        </ol>
        <p data-label className={`demo-label ${styles.label}`}>Illustrative. One made-up week with sixty orders.</p>
      </div>
    </section>
  );
}

