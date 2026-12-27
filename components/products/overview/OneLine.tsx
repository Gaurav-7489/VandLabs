"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import type { ProductPicture } from "@/lib/content";
import { clamp, fade, glideTo, mix, playScene, span } from "@/lib/scene";
import { Guarded } from "@/components/three/Guarded";
import { usePointer, useSceneGate } from "@/components/three/gate";
import type { Mood } from "@/components/three/AriaScene";
import { Car, TYRES } from "@/components/products/automotive/Car";
import { AriaFace } from "@/components/products/sales-buddy/AriaFace";
import { Shot } from "@/components/products/Shot";
import { drawLine, hop, type Ripple } from "./line";
import styles from "./OneLine.module.css";

const AriaScene = dynamic(() => import("@/components/three/AriaScene"), { ssr: false });
const COUNT = 3;
type Sheet = { cells: string[]; waits: string; done: string; alt: string };
type Thing = { slug: string; name: string; thing: string; link: string; single: boolean; body: string; views: { name: string; picture: ProductPicture }[] };

/** In screens of scroll: the way in, the stay with each of the three, the way from one to the next, and out. */
const OPEN = 1, HOLD = 1.35, MOVE = 0.95, EXIT = 0.3;
const SCREENS = OPEN + COUNT * HOLD + (COUNT - 1) * MOVE + EXIT;
const NARROW = "(max-width: 899px) and (max-aspect-ratio: 23/20)";
const CAR = 2610 / 820;
/** Aria's picture is a square: where the line passes her chin, how wide she is and how high she stands on it. */
const CHIN = 0.768, HEAD = 0.73, TALL = 0.7;

const glide = (v: number) => {
  const x = clamp(v);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const land = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
/** falls, and bounces once */
const fall = (v: number) => {
  const x = clamp(v);
  return x < 0.62 ? 1 - (x / 0.62) ** 2 : 0.11 * (1 - ((x - 0.81) / 0.19) ** 2);
};

/**
 * The three products on one line. First the line is a road: a car rolls in on it. Then it carries one row
 * of a spreadsheet, and then Aria, whose voice makes it move. Scrolling goes up close to each of them,
 * with the product's own screens standing behind, and on along the line to the next.
 */
export function OneLine({ sheet, things, children }: { sheet: Sheet; things: Thing[]; children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLCanvasElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const aria = useRef<HTMLDivElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const copies = useRef<(HTMLDivElement | null)[]>([]);
  const boards = useRef<(HTMLDivElement | null)[]>([]);
  const mood = useRef<Mood>({ talk: 0, listen: 0, glad: 0, ring: 0, x: -0.4, y: 0 });
  const hot = useRef(-1);
  const here = useRef(false);
  const [near, setNear] = useState(true);
  const pointer = usePointer();
  const [gate, scene] = useSceneGate<HTMLDivElement>("100px");
  const flat = scene.fallback || scene.reduced;

  useEffect(() => { if (flat) here.current = true; }, [flat]);
  const ready = useCallback(() => { here.current = true; }, []);

  useEffect(() => {
    const root = track.current!, st = view.current!, el = car.current!, strip = row.current!, her = aria.current!;
    const cells = Array.from(strip.children) as HTMLElement[];
    const wheels = el.querySelectorAll<HTMLElement>("[data-wheel]"), spins = el.querySelectorAll<HTMLElement>("[data-spin]");
    const cv = line.current!, pen = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const column = window.matchMedia(NARROW);

    let vw = 1, vh = 1, narrow = false, side = 0, D = [0, 1, 2], g1 = 0, cw = 1, rw = 1, az = 1, travel = 0, em = 0, bandH = 1, drop = 1;
    let y0 = [0, 0, 0], x0 = [0, 0, 0], s0 = [1, 1, 1], base = [0, 0, 0], at0 = [0, 0, 0], middles: number[] = [];
    let screens: { x: number; top: number; w: number; h: number }[] = [];

    const measure = (w: number, h: number) => {
      vw = w;
      vh = h;
      narrow = column.matches;
      side = narrow ? Math.max(20, vw * 0.045) : Math.max(vw * 0.045, (vw - 1600) / 2 + 80);
      const room = vw - 2 * side;
      D = (narrow ? [0, 1.04, 2.08] : [0, 1.02, 1.84]).map((k) => k * vw);
      const title = words.current!.querySelector("h1")!;
      const under = title.offsetTop + title.offsetHeight, foot = words.current!.offsetHeight;
      const cap = links.current[0]!.offsetHeight;

      // each of them up close
      g1 = narrow ? vh - 86 : vh * 0.83;
      cw = narrow ? Math.min(vw * 0.74, vh * 0.13 * CAR) : Math.min(vw * 0.45, vh * 0.235 * CAR);
      const ch = cw / CAR;
      em ||= strip.offsetWidth / parseFloat(getComputedStyle(strip).fontSize);
      strip.style.fontSize = `${narrow ? clamp(vh * 0.046, 24, 46) : Math.min(room / em, vh * (vh < 700 ? 0.07 : 0.085))}px`;
      rw = strip.offsetWidth;
      const rh = strip.offsetHeight;
      middles = cells.map((c) => c.offsetLeft + c.offsetWidth / 2 - rw / 2);
      travel = Math.max(0, rw - room);
      az = narrow ? Math.min(vh * 0.3, vw * 0.6) : Math.min(vh * 0.52, vw * 0.34);
      el.style.width = `${cw}px`;
      el.style.height = `${ch}px`;
      her.style.width = her.style.height = `${az}px`;

      // the screens behind them take the room that the words leave
      const words1 = narrow ? room : Math.min(vw * 0.36, 560);
      const most = narrow ? room : room - words1 - vw * 0.035;
      const feet = [g1 - ch * 0.88, g1 - rh - (narrow ? 14 : vh * 0.035), narrow ? g1 - az * TALL * 0.74 : g1 - vh * 0.075];
      screens = feet.map((foot1, i) => {
        const p = copies.current[i]!.children[1] as HTMLElement;
        const roof = narrow ? copies.current[i]!.offsetTop + p.offsetTop + p.offsetHeight + 14 : vh * 0.07;
        const sw = Math.min(most * (i === 2 && !narrow ? 0.9 : 1), Math.max(120, foot1 - roof) * 1.6), sh = sw / 1.6;
        const b = boards.current[i]!;
        b.style.width = `${sw}px`;
        b.style.height = `${g1 - foot1 + sh}px`;
        b.style.setProperty("--sh", `${sh}px`);
        return { x: narrow ? (vw - sw) / 2 : i === 1 ? side : vw - side - sw, top: foot1 - sh, w: sw, h: sh };
      });
      base = [narrow ? vw / 2 : screens[0].x + screens[0].w * 0.46, side + rw / 2 + (travel ? 0 : (room - rw) / 2), narrow ? vw / 2 : screens[2].x - az * HEAD * 0.08];

      // and all three together: side by side on one line, on a phone each on its own
      if (narrow) {
        const band = (vh - foot - 10) / 3, tall = band - cap - 16;
        // the row: its name and date are whole, and it leaves the window within its last cell
        const last = cells[cells.length - 1], shown = last.offsetLeft + last.offsetWidth * 0.5;
        drop = band - 10; // from the line above, never across the words
        y0 = [1, 2, 3].map((n) => foot + band * n - cap - 6);
        s0 = [Math.min(tall / ch, (vw * 0.68) / cw), Math.min((tall * 0.66) / rh, (vw - side) / shown, 1), Math.min(tall / (az * TALL), 1)];
        x0 = [side + (cw * s0[0]) / 2, side + (rw * s0[1]) / 2, vw - side - (az * HEAD * s0[2]) / 2];
        at0 = [side, side, side];
      } else {
        const y = Math.min(vh * 0.765, vh - cap - 44);
        drop = vh * 0.3;
        y0 = [y, y, y];
        s0 = [Math.min((y - foot - 12) / ch, (room * 0.34) / cw), (room * 0.362) / rw, Math.min((y - (vh < 480 ? foot : under) - 4) / (az * TALL), (room * 0.193) / (az * HEAD))];
        const lefts = [cw * s0[0], rw * s0[1], az * HEAD * s0[2]], free = (room - lefts[0] - lefts[1] - lefts[2]) / 2;
        at0 = [side, side + lefts[0] + free, vw - side - lefts[2]];
        x0 = at0.map((x, i) => x + lefts[i] / 2);
      }
      links.current.forEach((a, i) => {
        const tall = [ch * s0[0], rh * s0[1], az * TALL * s0[2]][i];
        a!.style.transform = `translate3d(${at0[i]}px,${y0[i] + (narrow ? 7 : 28)}px,0)`;
        a!.style.setProperty("--up", `${tall + 20}px`);
        a!.style.setProperty("--wide", `${narrow ? room : [cw, rw, az * HEAD][i] * s0[i]}px`);
      });

      // the line is drawn on a band around it; on a phone, where there are three, on the whole view
      bandH = narrow ? vh : clamp(vh * 0.26, 130, 260);
      cv.style.height = `${bandH}px`;
      const d = Math.min(window.devicePixelRatio || 1, 1.75);
      cv.width = Math.round(vw * d);
      cv.height = Math.round(bandH * d);
      pen.setTransform(d, 0, 0, d, 0, 0);
    };

    let t = 0, T = 0, A = 0, talk = 0, roll = 0, speed = 0, pitch = 0, wasX = NaN, wasEye = 0, shown = true;
    let nextWord = 0, ripples: Ripple[] = [];
    // it all arrives as the page opens, unless the reader lands further down
    if (still || root.getBoundingClientRect().top < -60) T = A = 99;

    const draw = (at: number, dt: number) => {
      const u = at * SCREENS, open = span(u, 0.05, OPEN), v = u - OPEN;
      const leg = [0, 1].map((i) => clamp((v - HOLD * (i + 1) - MOVE * i) / MOVE));
      const pos = glide(leg[0]) + glide(leg[1]), gone1 = Math.max(0, pos - 1);
      const eye = pos < 1 ? mix(D[0], D[1], pos) : mix(D[1], D[2], pos - 1); // how far along the line we look
      const part = [0, 1, 2].map((i) => clamp((v - i * (HOLD + MOVE)) / HOLD) * 3);
      const hurry = u > 0.12 ? 5 : 1;
      t += dt;
      T += dt * hurry;
      if (here.current && T > 1.5) A += dt * hurry;

      // Aria says something now and then, and it runs along the line
      const now = clamp(Math.round(pos), 0, 2), close = open > 0.9 && pos > 1.75;
      if (dt && A > 2 && open < 0.2 && t > nextWord) {
        nextWord = t + 6.5;
        ripples.push({ x: x0[2], at: t, h: 1 });
      }
      ripples = ripples.filter((r) => t - r.at < 2.6);
      const age = ripples.length ? t - ripples[ripples.length - 1].at : 9;
      const m = mood.current, k2 = part[2];
      const speaks = close ? (k2 < 1 && t % 4.4 < 3.1) || (k2 >= 1 && k2 < 2 && t % 3.7 < 1.3) : age < 0.8;
      m.talk = speaks ? 1 : 0;
      m.listen = close && k2 < 1 && !speaks ? 1 : 0;
      m.glad = close && k2 > 2.05 ? 0.8 : hot.current === 2 ? 0.8 : 0;
      const peeking = A > 0.35 && A < 1.25;
      const gaze = close ? (k2 >= 1 && k2 < 2 ? 0.62 : -0.3) : hot.current === 0 ? -0.95 : hot.current === 1 ? -0.7 : peeking ? Math.sin((A - 0.35) * 7) * 0.8 : -0.28;
      m.x = clamp(gaze + (hot.current < 0 ? pointer.current.x * 0.45 : 0), -1, 1);
      m.y = clamp((hot.current >= 0 && hot.current < 2 ? -0.3 : 0) + pointer.current.y * 0.4, -1, 1);
      talk += ((close && speaks ? 1 : 0) - talk) * Math.min(1, dt * 5);

      const reach = vw * 0.032, fast = vw * 0.95, high = Math.min(17, vh * 0.02) * (1 - open);
      const lift = (x: number) => (narrow ? 0 : hop(ripples, x, t, reach, fast) * high);
      const ground = y0.map((y) => mix(y, g1, open));
      const g = ground[0];
      light.current!.style.transform = `translate3d(0,${narrow ? g1 : g}px,0)`;
      light.current!.style.opacity = String(narrow ? open : 1);
      el.style.setProperty("--mirror", String(narrow ? open : 1));

      // the car: rolls in, comes closer, and drives on ahead
      const s = mix(s0[0], 1, open);
      const inwards = -(1 - land((T - 0.25) / 2.5)) * (x0[0] + cw * s0[0]);
      const ahead = leg[0] ** 2 * (vw - base[0] + cw * 0.7);
      const cx = mix(x0[0], base[0], open) + inwards + ahead;
      if (Number.isNaN(wasX)) wasX = cx;
      const moved = (cx - wasX + eye - wasEye) / s;
      wasX = cx;
      wasEye = eye;
      if (dt) roll += moved;
      const before = speed;
      if (dt) speed += (moved / dt - speed) * Math.min(1, dt * 9);
      if (dt) pitch += (clamp((-(speed - before) / dt) * 0.00065, -0.8, 0.8) - pitch) * Math.min(1, dt * 7);
      const rear = lift(cx - cw * s * 0.29), front = lift(cx + cw * s * 0.36);
      const tilt = pitch - Math.atan2(front - rear, cw * s * 0.65) * 57.3;
      const seen = leg[0] < 1;
      el.style.visibility = seen ? "visible" : "hidden";
      if (seen) {
        el.style.transform = `translate3d(${cx - cw / 2}px,${ground[0] - (cw / CAR) * TYRES.ground - (rear + front) / 2}px,0) scale(${s}) rotate(${tilt}deg)`;
        const turn = `rotate(${((roll / (cw * TYRES.radius)) * 57.2958) % 360}deg)`;
        wheels.forEach((w) => (w.style.transform = turn));
        const blur = span(Math.abs(speed) / (cw * TYRES.radius) / 26, 0.2, 0.65);
        spins.forEach((w) => (w.style.opacity = String(blur)));
      }

      // the row: its cells drop onto the line; up close it glides past
      const past = travel * span(part[1] / 3, 0.08, 0.6);
      const rs = mix(s0[1], 1, open), rx = mix(x0[1], base[1] + D[1] - eye - past - gone1 * vw * 0.26, open);
      strip.style.transform = `translate3d(${rx - rw / 2}px,${ground[1] - strip.offsetHeight}px,0) scale(${rs})`;
      cells.forEach((c, i) => {
        const q = (T - 1.05 - i * 0.14) / 0.62;
        c.style.transform = `translate3d(0,${-(fall(q) * drop + lift(rx + middles[i] * rs)) / rs}px,0)`;
        c.style.opacity = String(clamp(q * 5));
      });
      strip.dataset.state = part[1] >= 2.02 ? "done" : part[1] >= 1.02 ? "late" : "";

      // Aria: looks over the line, waits, and comes up
      const up = A < 1.25 ? 0.4 * land(A / 0.45) : 0.4 + 0.6 * land((A - 1.25) / 0.6) + Math.sin(clamp((A - 1.25) / 0.75) * Math.PI) * 0.07;
      const as = mix(s0[2], 1, open), ax = mix(x0[2], base[2] + D[2] - eye, open);
      her.style.transform = `translate3d(${ax - az / 2}px,${ground[2] - az * CHIN - lift(ax) * 0.5}px,0) scale(${as})`;
      her.style.setProperty("--down", `${(1 - up) * 84}%`);
      const now2 = ax - az * 0.6 < vw && ax + az * 0.6 > 0;
      if (now2 !== shown) setNear((shown = now2));

      // the words, the names, and what stands behind each of them
      const gone = span(open, 0.02, 0.34);
      fade(words.current!, 1 - gone);
      words.current!.style.transform = `translate3d(0,${-gone * 70}px,0)`;
      links.current.forEach((a, i) => {
        // the last name comes with Aria, but does not wait for her for ever; one that is pointed at comes at once
        fade(a!, (still || hot.current === i ? 1 : i < 2 ? span(T, 1.5 + i / 2, 2.1 + i / 2) : Math.max(span(A, 1.4, 2), span(T, 4.6, 5.2))) * (1 - gone));
      });
      if (!still) {
        copies.current.forEach((c, i) => {
          const off = pos - i, late = narrow ? 0.3 : i === 1 ? 0.13 : 0.34;
          const w = (1 - (off > 0 ? span(off, 0.02, 0.17) : span(-off, 0.01, late))) * (i ? 1 : span(open, 0.55, 0.95));
          c!.style.opacity = String(w);
          c!.style.transform = `translate3d(${(i - pos + (i ? 0 : (1 - open) * 0.5)) * vw * 0.42}px,0,0)`;
          c!.dataset.on = w > 0.6 ? "1" : "0";
        });
        boards.current.forEach((b, i) => {
          const { x, top, w, h } = screens[i];
          const px = x + D[i] - eye, visible = open > 0.2 && px < vw + 40 && px + w > -40;
          if (!visible) b!.style.transform = "translate3d(200vw,0,0)";
          if (!visible) return;
          const rise = i ? span(pos, i - 0.62, i - 0.02) : span(open, 0.3, 1), deep = (1 - rise) * (g1 - top + 30);
          b!.style.transform = `translate3d(${px}px,${top + deep + (g - g1)}px,0)`;
          b!.style.setProperty("--deep", `${deep}px`);
          b!.style.setProperty("--reel", `${-(span(part[i], 0.82, 1.18) + span(part[i], 1.82, 2.18)) * h}px`);
          copies.current[i]!.style.setProperty("--part", String(part[i]));
          const m1 = String(Math.min(2, Math.floor(part[i])));
          if (b!.dataset.now !== m1) {
            b!.dataset.now = m1;
            copies.current[i]!.querySelectorAll("button").forEach((e, n) => (String(n) === m1 ? e.setAttribute("aria-current", "step") : e.removeAttribute("aria-current")));
          }
        });
        root.dataset.at = open > 0.9 ? String(now) : "";
      }

      cv.style.transform = `translate3d(0,${narrow ? 0 : g - bandH / 2}px,0)`;
      drawLine(pen, vw, bandH, {
        t, talk, loud: narrow ? vh * 0.055 : bandH * 0.4, mouth: ax, lift, drawn: land(T / 1.15),
        lines: narrow ? ground.map((y, i) => ({ y, alpha: i === 0 ? 1 : 1 - span(open, 0, 0.4) })) : [{ y: bandH / 2, alpha: 1 }],
        road: { x: cx, shift: roll * s, alpha: (1 - span(pos, 0.2, 0.8)) * (narrow ? open : 1) },
      });
    };

    return playScene({ track: root, view: st, measure, draw, rate: 5.5, top: 0.17, watch: [words.current!] });
  }, [pointer]);

  // the keyboard can reach what the scene is not showing; the scene then goes there
  const back = (e: FocusEvent) => { if (track.current!.dataset.at && e.target.matches(":focus-visible")) glideTo(track.current!); };
  const show = (i: number, m = 0) => glideTo(track.current!, (OPEN + i * (HOLD + MOVE) + (HOLD * (m + 0.5)) / 3) / SCREENS);

  return (
    <section ref={track} data-hero data-ambient="0" aria-labelledby="products-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <span data-pin="quiet" className={styles.pin} aria-hidden />
      <div className={styles.stage}>
        <div ref={view} className={styles.view}>
          <div ref={light} className={styles.light} aria-hidden />
          <canvas ref={line} className={styles.line} aria-hidden />
          <div ref={car} className={styles.car} role="img" aria-label="A blue coupé">
            <span className={styles.mirror}><Car beam={false} /></span>
            <Car />
          </div>
          <div ref={row} className={styles.row} role="img" aria-label={sheet.alt}>
            {sheet.cells.map((c) => <span key={c} className={styles.cell}>{c}</span>)}
            <span className={styles.cell} data-last="">
              <span className={styles.flip}><b>{sheet.waits}</b><b>{sheet.done}</b></span>
            </span>
          </div>
          <div ref={aria} className={styles.aria}>
            <div ref={gate} className={styles.peek}>
              <div className={styles.body}>
                {flat ? <AriaFace className={styles.flat} /> : scene.mount ? <Guarded instead={<AriaFace className={styles.flat} />} onFail={ready}><AriaScene mood={mood} active={scene.active && near} low={scene.low} ready={ready} className={styles.canvas} /></Guarded> : null}
              </div>
            </div>
          </div>
          <div ref={words} className={styles.words} onFocus={back}>{children}</div>
          <nav aria-label="Our products" className={styles.things} onFocus={back}>
            {things.map((p, i) => (
              <Link key={p.slug} ref={(e) => { links.current[i] = e; }} href={`/products/${p.slug}`} className={styles.thing} onPointerEnter={() => { hot.current = i; }} onPointerLeave={() => { hot.current = -1; }} onFocus={() => { hot.current = i; }} onBlur={() => { hot.current = -1; }}>
                <b>{p.thing}</b>{" "}
                <span>{p.name}</span>
              </Link>
            ))}
          </nav>
        </div>
        <ol className={styles.chapters}>
          {things.map((p, i) => (
            <li key={p.slug} onFocus={(e) => { if (track.current!.dataset.at !== String(i) && e.target.matches(":focus-visible")) show(i); }}>
              <div ref={(e) => { copies.current[i] = e; }} className={styles.copy} data-right={i === 1 || undefined}>
                <h2 className={styles.name}>{p.name}</h2>
                <p className={styles.text}>{p.body}</p>
                <div role="group" aria-label={`Screens of ${p.name}`} className={styles.views}>
                  {p.views.map((v, m) => <button key={v.name} type="button" style={{ ["--m" as string]: m }} onClick={() => show(i, m)}>{v.name}</button>)}
                </div>
                <Link href={`/products/${p.slug}`} className={`btn btn-primary ${styles.go}`}>{p.link}<span className="sr-only">, {p.name}</span></Link>
              </div>
              <div ref={(e) => { boards.current[i] = e; }} className={styles.board}>
                <div className={styles.frame}>
                  <div className={styles.reel}>
                    {p.views.map((v) => <Shot key={v.name} piece={v.picture} single={p.single} sizes="(min-width: 900px) 56vw, 92vw" />)}
                    {i === 1 ? <i className={styles.mark} aria-hidden /> : null}
                  </div>
                </div>
                <span className={styles.legs} aria-hidden />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
