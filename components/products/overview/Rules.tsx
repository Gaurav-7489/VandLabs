"use client";

import { useEffect, useRef } from "react";
import { productRules, type Proof } from "@/lib/content";
import { useIsLight } from "@/lib/hooks";
import { clamp, playScene, span } from "@/lib/scene";
import { usePointer } from "@/components/three/gate";
import { DAY, NIGHT } from "@/components/products/sales-buddy/voice";
import { Shot } from "@/components/products/Shot";
import styles from "./Rules.module.css";

/** Where the proofs hang around each rule: left and width in percent of the window's width, top in percent of its height. `far`: how much later than the words a piece arrives. */
const PLACES = [
  [{ x: 5.5, y: 44, w: 30, far: 0.14 }, { x: 39.5, y: 62, w: 27.5, far: -0.1 }, { x: 70, y: 33, w: 25.5, far: 0.34 }],
  [{ x: 4.5, y: 60, w: 31, far: -0.1 }, { x: 38.5, y: 43, w: 29, far: 0.2 }, { x: 70.5, y: 30, w: 25, far: 0.34 }],
  [{ x: 69, y: 31, w: 26.5, far: 0.3 }, { x: 4.5, y: 44, w: 32, far: 0.12 }, { x: 40, y: 56, w: 25, far: -0.1 }],
];
const BEATS = productRules.length + 1;
/** screens of scroll from one to the next, and a rest at the end */
const LEG = 1.25, REST = 0.45;
const SCREENS = (BEATS - 1) * LEG + REST;
const DEPTH = 1500, EYE = 1000, DUST = 2600;

/** Rests, flies on, rests. It never stands quite still. */
const glide = (t: number) => {
  const d = 0.29;
  if (t < d) return (t / d) * 0.024;
  if (t > 1 - d) return 1 - ((1 - t) / d) * 0.024;
  const x = (t - d) / (1 - 2 * d);
  return 0.024 + x * x * x * (x * (x * 6 - 15) + 10) * 0.952;
};

function Piece({ proof: { picture, cut, cutS, mark, single } }: { proof: Proof }) {
  const [, w, h] = picture;
  const vars = { "--iw": w, "--ih": h, "--a": cut[0], "--b": cut[1], "--as": (cutS ?? cut)[0], "--bs": (cutS ?? cut)[1] } as React.CSSProperties;
  return (
    <div className={styles.cut} style={vars}>
      <div>
        <Shot piece={picture} single={single} sizes="(min-width: 900px) 460px, 88vw" />
        {mark.map(([from, to, y], i) => <i key={y} aria-hidden style={{ left: `${from}%`, width: `${to - from}%`, top: `${y}%`, ["--n" as string]: i }} />)}
      </div>
    </div>
  );
}

/**
 * What the three products have in common. The view flies forward from rule to rule; around each hang real
 * pieces of the three products, with the words that prove it underlined in red.
 */
export function Rules() {
  const track = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const pointer = usePointer();
  const day = useIsLight();
  const daylight = useRef(day);
  useEffect(() => { daylight.current = day; }, [day]);

  useEffect(() => {
    const st = view.current!, cv = dust.current!, pen = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const things = Array.from(st.querySelectorAll<HTMLElement>("[data-beat]")).map((el) => ({ el, beat: Number(el.dataset.beat), far: Number(el.dataset.far ?? 0), x: 0, y: 0 }));
    // the same dust on every visit
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const specks = Array.from({ length: 260 }, () => ({ x: (rnd() - 0.5) * 3.4, y: (rnd() - 0.5) * 3.4, z: rnd() * DUST, r: 0.8 + rnd() ** 3 * 2.4 }));
    let vw = 1, vh = 1, was = 0, drift = 0, mx = 0, my = 0;
    const measure = (w: number, h: number) => {
      vw = w;
      vh = h;
      if (still) return;
      for (const t of things) {
        t.x = t.el.offsetLeft + t.el.offsetWidth / 2 - vw / 2;
        t.y = t.el.offsetTop + t.el.offsetHeight / 2 - vh * 0.48;
      }
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(vw * d);
      cv.height = Math.round(vh * d);
      pen.setTransform(d, 0, 0, d, 0, 0);
    };
    const draw = (at: number, dt: number) => {
      if (still) return;
      const u = Math.min(BEATS - 1.0001, (at * SCREENS) / LEG), n = Math.floor(u), pos = n + glide(u - n);
      // the cursor turns the reader's head a little: what is nearer moves more
      mx += (pointer.current.x - mx) * Math.min(1, dt * 3);
      my += (pointer.current.y - my) * Math.min(1, dt * 3);
      for (const { el, beat, far, x, y } of things) {
        const q = beat - pos, z = q * DEPTH * (1 + far);
        const seen = q > 0 ? 1 - span(q, 0.24, 0.84) : 1 - span(-q, 0.1, 0.4);
        el.style.opacity = String(seen);
        if (!seen) continue;
        const s = EYE / Math.max(120, EYE + z);
        const near = (0.35 - far) * 30 * s;
        el.style.transform = `translate3d(${x * (s - 1) - mx * near}px,${y * (s - 1) + my * near * 0.6}px,0) scale(${s})`;
        el.dataset.on = Math.abs(q) < 0.12 ? "1" : "0";
      }
      // dust, which draws out into streaks while we fly
      drift += dt * 16;
      const eye = pos * DEPTH + drift, step = clamp(eye - was, -60, 60);
      was = eye;
      pen.clearRect(0, 0, vw, vh);
      const [main, soft] = (daylight.current ? DAY : NIGHT).aria, color = (daylight.current ? soft : main).join(",");
      const cx = vw / 2, cy = vh * 0.48, half = Math.max(vw, vh) / 2;
      pen.lineCap = "round";
      for (const p of specks) {
        const z = (((p.z - eye) % DUST) + DUST) % DUST, s = EYE / (EYE + z - 700);
        if (z < 60) continue;
        const px = cx + p.x * half * s, py = cy + p.y * half * s;
        if (px < -20 || px > vw + 20 || py < -20 || py > vh + 20) continue;
        const s2 = EYE / (EYE + z - 700 + step * 2.4);
        pen.strokeStyle = `rgba(${color},${clamp((DUST - z) / 1100) * clamp((z - 60) / 260) * 0.85})`;
        pen.lineWidth = p.r * Math.min(2.6, s) * 1.1;
        pen.beginPath();
        pen.moveTo(px, py);
        pen.lineTo(cx + p.x * half * s2 + 0.01, cy + p.y * half * s2);
        pen.stroke();
      }
    };
    return playScene({ track: track.current!, view: st, measure, draw, rate: 5.5, top: 0.22, watch: things.map((t) => t.el) });
  }, [pointer]);

  return (
    <section ref={track} id="rules" data-ambient="0" aria-labelledby="rules-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <span data-pin="quiet" className={styles.pin} aria-hidden />
      <div className={styles.stage}>
        <div ref={view} className={styles.view}>
          <canvas ref={dust} className={styles.dust} aria-hidden />
          <h2 id="rules-title" data-beat={0} className={styles.open}>Three products. <span>The same three rules.</span></h2>
          <ol className={styles.rules}>
            {productRules.map((r, i) => (
              <li key={r.title}>
                <h3 data-beat={i + 1} className={styles.rule}>{r.title}</h3>
                <ul>
                  {r.proofs.map((p, m) => {
                    const at = PLACES[i][m];
                    return (
                      <li key={p.by} data-beat={i + 1} data-far={at.far} className={styles.proof} style={{ ["--x" as string]: at.x, ["--y" as string]: at.y, ["--w" as string]: at.w, ["--m" as string]: m }}>
                        <Piece proof={p} />
                        <p><span>{p.by}</span> {p.line}</p>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
