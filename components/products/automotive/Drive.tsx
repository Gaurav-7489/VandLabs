"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { CarStop } from "@/lib/content";
import { clamp, ease, fade, glideTo, mix, playScene, span } from "@/lib/scene";
import { Shot } from "@/components/products/Shot";
import { Car } from "./Car";
import styles from "./Drive.module.css";

/**
 * The scene is laid out in the pixels of one photograph: a car parked at an entrance. The car was cut
 * out of it, its wheels were made to turn, and the street behind it was rebuilt.
 */
const GROUND = 1625; // where the tyres touch, in photo rows
const CAR = { x: 80, y: 820, w: 2610, h: 820 };
const MID = CAR.x + CAR.w / 2;
const STREET = { x: -900, y: -512, w: 5400, h: 2118 };
const ROAD = { y: 1590, w: 2656, h: 328 };
const TYRE = 186;

/** What stands behind the car, from which stop to which. */
const PLACES = [
  { name: "workshop", from: 1, to: 2 },
  { name: "city", from: 3, to: 4 },
  { name: "pass", from: 5, to: 5 },
  { name: "dawn", from: 7, to: 7 },
];
const LEG = 0.85; // screens of scroll from one stop to the next
const EXIT = 0.7;
const TEST_DRIVE = 5;
/** One column: the words on top, the board over the car. The same line is drawn in the stylesheet. */
const NARROW = "(max-width: 899px) and (max-aspect-ratio: 23/20)";

/** Rests at a stop, pulls away, brakes for the next. It never stands quite still under a scrolling finger. */
const glide = (t: number) => {
  const d = 0.27;
  if (t < d) return (t / d) * 0.018;
  if (t > 1 - d) return 1 - ((1 - t) / d) * 0.018;
  const x = (t - d) / (1 - 2 * d);
  return 0.018 + x * x * x * (x * (x * 6 - 15) + 10) * 0.964;
};

type Board = { half: number; lift: number; over: number };

/**
 * One car, followed from the day it arrives to the day it is sold. It drives into its own photograph
 * and parks; scrolling pulls the view back and drives it from stop to stop. At each one the product's
 * own card for that day stands at the roadside. The wheels turn by exactly the distance covered.
 */
export function Drive({ stops, head, foot }: { stops: CarStop[]; head: ReactNode; foot: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const streets = useRef<(HTMLDivElement | null)[]>([]);
  const road = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const copies = useRef<(HTMLDivElement | null)[]>([]);
  const boards = useRef<(HTMLDivElement | null)[]>([]);
  const stones = useRef<(HTMLSpanElement | null)[]>([]);
  const places = useRef<(HTMLDivElement | null)[]>([]);
  const ticks = useRef<HTMLElement>(null);
  const last = stops.length - 1;
  const screens = 1 + last * LEG + EXIT;

  useEffect(() => {
    const root = track.current!;
    const st = view.current!;
    const el = car.current!;
    const foot = words.current!.lastElementChild as HTMLElement;
    const spins = el.querySelectorAll<HTMLElement>("[data-spin]");
    const wheels = el.querySelectorAll<HTMLElement>("[data-wheel]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const oneColumn = window.matchMedia(NARROW);

    let vw = 0, vh = 0, k0 = 1, k1 = 1, g0 = 0, g1 = 0, c1 = 0, bx = 0, sx = 0, D = 0;
    let info: Board[] = [];
    let warm = -1;

    const measure = (w: number, h: number) => {
      vw = w;
      vh = h;
      const narrow = oneColumn.matches;
      // the road runs right above the words it opens with
      const line = narrow ? foot.offsetTop : words.current!.offsetTop;
      k0 = Math.max(0.05, Math.min((line - 48) / (narrow ? 1000 : GROUND + 190), (vw * 0.94) / CAR.w));
      g0 = line - 190 * k0;
      k1 = narrow ? Math.min((vw * 0.8) / CAR.w, (vh * 0.155) / CAR.h) : Math.min((vw * 0.42) / CAR.w, (vh * 0.25) / CAR.h);
      g1 = narrow ? vh - 68 : vh - clamp(vh * 0.105, 58, 92) - 285 * k1;
      const side = Math.max(vw * 0.045, (vw - 1600) / 2 + 72);
      c1 = narrow ? vw / 2 : side + (CAR.w * k1) / 2 + vw * 0.012;
      bx = narrow ? vw / 2 : Math.min(vw * 0.76, vw - side - vw * 0.15);
      D = vw * 1.18;
      for (const s of streets.current) if (s) {
        s.style.width = `${STREET.w * k0}px`;
        s.style.height = `${STREET.h * k0}px`;
      }
      road.current!.style.width = `${(vw / k1 + ROAD.w * 2) * k0}px`;
      road.current!.style.height = `${ROAD.h * k0}px`;
      road.current!.style.backgroundSize = `${ROAD.w * k0}px ${ROAD.h * k0}px`;
      el.style.width = `${CAR.w * k0}px`;
      el.style.height = `${CAR.h * k0}px`;
      st.style.setProperty("--horizon", `${g1 - 34 * k1}px`);
      if (still) return;

      // each board is as large as the room between the words and the road allows
      const roof = 805 * k1 + 8;
      info = stops.map(({ pictures }, i) => {
        const [, pw, ph] = pictures[0];
        const n = pictures.length;
        const top = narrow ? copies.current[i]!.offsetTop + copies.current[i]!.offsetHeight + 14 : Math.max(56, vh * 0.1);
        const lift = !narrow ? Math.max(24, vh * 0.045) : g1 - roof - top > 236 ? roof : roof * 0.55;
        const room = g1 - lift - top;
        const wide = narrow ? Math.min(vw - 40, 400) : Math.min(430, vw * 0.31);
        const fits = ((room - (n - 1) * 10) / n) * (pw / ph);
        const bw = Math.min(wide, Math.max(fits, Math.min(wide, narrow ? 272 : 250)));
        const tall = (bw * ph) / pw;
        const b = boards.current[i]!;
        b.style.width = `${bw}px`;
        b.style.setProperty("--room", `${room}px`);
        b.style.setProperty("--legs", `${lift}px`);
        b.style.setProperty("--gap", `${n > 1 ? Math.min(10, (room - n * tall) / (n - 1)) : 0}px`);
        return { half: bw / 2, lift, over: n > 1 ? 0 : Math.max(0, tall - room) };
      });
      // a kerb stone for every day, in the gap between the car and the board
      const free = bx - Math.max(...info.map((b) => b.half)) - (c1 + (CAR.w * k1) / 2);
      sx = c1 + (CAR.w * k1) / 2 + free / 2;
      st.dataset.stones = !narrow && free > 270 * k1 ? "1" : "0";
      for (const s of stones.current) s!.style.height = `${390 * k1}px`;
    };

    // pictures are fetched shortly before the car reaches them
    const fetchUpTo = (i: number) => {
      if (warm < 0) st.dataset.warm = "1";
      for (; warm < Math.min(i, last); warm++) boards.current[warm + 1]!.querySelectorAll("img").forEach((m) => { if (m.getClientRects().length) m.loading = "eager"; });
    };

    let roll = 0; // how far the car is from where the view expects it, in photo pixels
    let extra = 0; // road covered while the reader rests at the test drive
    let was = 0;
    let speed = 0;
    let pitch = 0;
    // it arrives as the page opens, unless the reader lands further down
    let coming = still || root.getBoundingClientRect().top < -40 ? 1 : 0;

    const draw = (at: number, dt: number) => {
      const u = at * screens;
      const open = clamp(u);
      const j = clamp(u - 1, 0, last * LEG) / LEG;
      const n = Math.min(last - 1, Math.floor(j));
      const pos = n + glide(j - n);
      const out = ease(clamp((u - 1 - last * LEG - 0.1) / (EXIT - 0.1)));
      const pull = ease(clamp(open / 0.82));
      const k = k0 * Math.pow(k1 / k0, pull);
      const ground = mix(g0, g1, pull);
      const cx = mix(vw / 2, c1, pull);
      const T = pos * D;

      if (coming < 1 && dt) coming = Math.min(1, coming + dt / 2.7);
      if (coming < 1 && open > 0.25) coming = 1;
      roll = -Math.pow(1 - coming, 3) * (vw / 2 / k0 + CAR.w * 0.7) + out * ((vw - c1) / k1 + CAR.w * 0.7);
      const cruise = (1 - span(Math.abs(pos - TEST_DRIVE), 0.03, 0.2)) * ((vw * 0.34) / k1);
      extra += cruise * dt;

      const dist = T / k1 + extra + roll;
      const v = dt ? (dist - was) / dt : 0;
      was = dist;
      const before = speed;
      speed += (v - speed) * Math.min(1, dt * 9);
      const push = dt ? (speed - before) / dt : 0;
      pitch += (clamp(-push * k * 0.0011, -0.75, 0.75) - pitch) * Math.min(1, dt * 7);
      const fast = clamp(Math.abs(speed) / TYRE / 26);

      const put = (s: HTMLElement | null, from: number) => {
        if (!s) return;
        const x = cx + (STREET.x - MID) * k + from * D - T;
        const seen = x < vw && x + STREET.w * k > 0;
        s.style.visibility = seen ? "visible" : "hidden";
        if (seen) s.style.transform = `translate3d(${x}px,${ground + (STREET.y - GROUND) * k}px,0) scale(${k / k0})`;
      };
      put(streets.current[0], 0);
      put(streets.current[1], 6);
      const shift = (((cx / k - T / k1 - extra) % ROAD.w) + ROAD.w) % ROAD.w;
      road.current!.style.transform = `translate3d(${(shift - ROAD.w) * k}px,${ground + (ROAD.y - GROUND) * k}px,0) scale(${k / k0})`;

      const bob = Math.sin(dist / 260) * 0.9 * fast;
      el.style.transform = `translate3d(${cx + roll * k - (CAR.w * k) / 2}px,${ground + (CAR.y - GROUND) * k + bob}px,0) scale(${k / k0}) rotate(${pitch}deg)`;
      const turn = `rotate(${((dist / TYRE) * 57.2958) % 360}deg)`;
      wheels.forEach((w) => (w.style.transform = turn));
      spins.forEach((w) => (w.style.opacity = String(ease(clamp((fast - 0.2) / 0.45)))));

      const gone = span(open, 0.06, 0.4);
      fade(words.current!, 1 - gone);
      words.current!.style.transform = `translate3d(0,${span(open, 0.02, 0.5) * 70}px,0)`;
      if (still) return;
      if (open > 0 || coming === 1) fetchUpTo(Math.ceil(pos + 0.9));

      const here = span(open, 0.46, 0.88);
      veil.current!.style.opacity = String(here);
      copies.current.forEach((c, i) => {
        const w = (1 - span(Math.abs(pos - i), 0.1, 0.4)) * (i ? 1 : here);
        c!.style.opacity = String(w);
        c!.style.transform = `translate3d(${(i - pos + (i ? 0 : 1 - here) * 0.4) * vw * 0.32}px,0,0)`;
      });
      boards.current.forEach((b, i) => {
        const { half, lift, over } = info[i];
        const x = bx + i * D - T + (i ? 0 : (1 - here) * vw * 0.75);
        const seen = open > 0.38 && x + half > -60 && x - half < vw + 60;
        b!.style.transform = seen ? `translate3d(${x - half}px,${ground - lift}px,0) translateY(-100%)` : "translate3d(200vw,0,0)";
        if (!seen) return;
        // a card taller than its room glides through its window while the car rests
        if (over) b!.style.setProperty("--pan", `${-over * ease(i ? (j - i + 0.2) / 0.4 : j / 0.22)}px`);
        // several cards on one board land one after another
        if (stops[i].pictures.length > 1) b!.style.setProperty("--here", String(clamp((j - i + 0.46) / 0.4)));
      });
      stones.current.forEach((s, i) => {
        const x = sx + i * D - T + (i ? 0 : (1 - here) * vw * 0.75) - (i === TEST_DRIVE ? extra * k1 : 0);
        s!.style.transform = open > 0.38 && x > -120 && x < vw + 120 ? `translate3d(${x}px,${ground - 20 * k}px,0) translate(-50%,-100%)` : "translate3d(200vw,0,0)";
      });
      places.current.forEach((p, i) => {
        const { from, to } = PLACES[i];
        const off = pos < from ? from - pos : pos > to ? pos - to : 0;
        const w = 1 - span(off, 0.24, 0.74);
        p!.style.visibility = w > 0.004 ? "visible" : "hidden";
        if (w <= 0.004) return;
        p!.style.opacity = String(w);
        const drift = ((from + to) / 2 - pos) * 0.055 - (i === 2 ? 0.05 * (1 - Math.exp((-extra * k1) / (vw * 9))) : 0);
        p!.style.transform = `translate3d(${drift * vw}px,0,0)`;
      });
      ticks.current!.style.setProperty("--at", String(pos / last));
      fade(ticks.current!, here);
      ticks.current!.dataset.on = here > 0.5 ? "1" : "0";
      const now = String(Math.round(pos));
      if (ticks.current!.dataset.now !== now) {
        ticks.current!.dataset.now = now;
        ticks.current!.querySelectorAll("button").forEach((b, i) => (i === Number(now) ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
      }
    };

    return playScene({ track: root, view: st, measure, draw, rate: 5.5, top: 0.17 });
  }, [last, screens, stops]);

  return (
    <section ref={track} data-hero data-pin data-ambient="0" aria-labelledby="product-title" className={styles.track} style={{ ["--screens" as string]: screens }}>
      <div className={styles.stage}>
        <div ref={view} className={styles.view}>
          {PLACES.map((p, i) => (
            <div key={p.name} ref={(e) => { places.current[i] = e; }} className={`${styles.place} ${styles[p.name]}`} aria-hidden />
          ))}
          <div ref={(e) => { streets.current[0] = e; }} className={styles.street} aria-hidden />
          <div ref={(e) => { streets.current[1] = e; }} className={styles.street} aria-hidden />
          <div ref={veil} className={styles.veil} aria-hidden />
          <div ref={road} className={styles.road} aria-hidden />
          <div ref={car} className={styles.car} role="img" aria-label="A blue coupé at the roadside">
            <Car />
          </div>
          <div ref={words} className={styles.words} onFocus={(e) => { if (e.target.matches(":focus-visible")) glideTo(track.current!); }}>
            <div>{head}</div>
            <div>{foot}</div>
          </div>
        </div>
        <ol className={styles.stops}>
          {stops.map((s, i) => (
            <li key={s.id}>
              <div ref={(e) => { copies.current[i] = e; }} className={styles.copy}>
                <p className={styles.day}>Day {s.day}</p>
                <h2 className="t-section">{s.title}</h2>
                <p className={styles.body}>{s.body}</p>
              </div>
              <span ref={(e) => { stones.current[i] = e; }} className={styles.stone} aria-hidden>
                <b>Day</b>
                <i>{s.day}</i>
              </span>
              <div ref={(e) => { boards.current[i] = e; }} className={styles.board} data-many={s.pictures.length > 1 ? "" : undefined} data-riding={i === TEST_DRIVE ? "" : undefined}>
                {s.pictures.map((p, m) => (
                  <span key={p[0]} className={styles.card} style={{ ["--m" as string]: m }}>
                    <Shot piece={p} sizes="(min-width: 900px) 430px, 92vw" />
                  </span>
                ))}
                <span className={styles.legs} aria-hidden />
              </div>
            </li>
          ))}
        </ol>
        <nav ref={ticks} aria-label="Days" className={styles.ticks} onFocus={(e) => { if (ticks.current!.dataset.on === "0" && e.target.matches(":focus-visible")) (e.target as HTMLElement).click(); }}>
          {stops.map((s, i) => (
            <button key={s.id} type="button" onClick={() => glideTo(track.current!, (1 + i * LEG) / screens)}>
              <span className={styles.label}>
                Day {s.day}
                <span>, {s.tick}</span>
              </span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
