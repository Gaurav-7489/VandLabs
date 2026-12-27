"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { away, box, thread, type Sizes } from "@/lib/chain";
import { useReducedMotion } from "@/lib/hooks";
import styles from "./Slides.module.css";

export type Slide = {
  client: string;
  /** the client's own words, and not ours about the work */
  quote: boolean;
  loud: string;
  rest: string;
  name: string;
  role: string;
  href: string;
  picture: { src: string; alt: string; at?: string };
};

/** how long a slide stays by itself */
const STAY = 6000;
/** the rim around a card, how round it is, and where it stands upright (the same in Slides.module.css) */
const RIM = 8, ROUND = 30, TALL = "(max-width: 767px)";

function sizes(width: number, height: number, tall: boolean): Sizes {
  if (tall) {
    const w = Math.min(width - 84, 420);
    return { wide: [w, 34, 18, 8], high: [height, height * 0.62, height * 0.36, 20], gap: 26 };
  }
  const w = Math.min(width * 0.62, height * 1.62), s = Math.min(112, width * 0.075);
  return { wide: [w, s, s * 0.62, s * 0.3], high: [height, height * 0.66, height * 0.37, 40], gap: 36 };
}

/**
 * The slides. One number says which card is in the middle; while it moves, every card and the thread between them
 * are laid out anew (lib/chain.ts), and at rest nothing runs. They move on by themselves until someone takes over,
 * follow a finger, and can be reached with the keyboard. Without scripts they are a row to scroll through.
 */
export function Slides({ slides }: { slides: Slide[] }) {
  const all = slides.length;
  const [now, setNow] = useState(0);
  const [auto, setAuto] = useState(true);
  const [rest, setRest] = useState(false);
  const [seen, setSeen] = useState(false);
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const move = useRef<(to: number, still?: boolean) => void>(() => {});
  /** where the row is and where it goes, in cards; it counts on past the last one */
  const way = useRef({ at: 0, to: 0, speed: 0 });

  const go = useCallback((by: number) => {
    const w = way.current;
    w.to = Math.round(w.to) + by;
    setNow(((w.to % all) + all) % all);
    move.current(w.to);
  }, [all]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-slide]")), tall = window.matchMedia(TALL), w = way.current;
    let raf = 0, last = 0, width = 0, height = 0, size: Sizes | null = null;

    const lay = () => {
      if (!size) return;
      const s = size, boxes = cards.map((_, i) => box(away(i, w.at, all), s));
      cards.forEach((card, i) => {
        const d = Math.abs(away(i, w.at, all)), b = boxes[i], near = Math.max(0, 1 - d);
        card.style.width = `${b.w.toFixed(1)}px`;
        card.style.height = `${b.h.toFixed(1)}px`;
        card.style.transform = `translate(${(width / 2 + b.x - b.w / 2).toFixed(1)}px, ${((height - b.h) / 2).toFixed(1)}px)`;
        // past the second neighbor a card is about to change sides
        card.style.opacity = Math.max(0, Math.min(1, (2.75 - d) * 2.5)).toFixed(2);
        card.style.setProperty("--near", near.toFixed(3));
        card.style.setProperty("--say", Math.max(0, 1 - d * 4.5).toFixed(3));
      });
      path.current?.setAttribute("d", thread(boxes.filter((_, i) => Math.abs(away(i, w.at, all)) < 2.6), width / 2, height / 2, RIM, ROUND + RIM));
    };
    const frame = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(0.033, (t - last) / 1000) : 0.016;
      last = t;
      // a spring that comes to rest without swinging
      w.speed += ((w.to - w.at) * 46 - w.speed * 12.6) * dt;
      w.at += w.speed * dt;
      if (Math.abs(w.to - w.at) < 0.0008 && Math.abs(w.speed) < 0.004) Object.assign(w, { at: w.to, speed: 0 });
      lay();
      if (w.at !== w.to) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    move.current = (to, still) => {
      w.to = to;
      if (still || reduced) {
        Object.assign(w, { at: to, speed: 0 });
        lay();
      } else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    };
    const measure = () => {
      width = el.clientWidth;
      height = el.clientHeight;
      size = sizes(width, height - RIM * 2, tall.matches);
      height = el.clientHeight;
      el.style.setProperty("--w", `${size.wide[0].toFixed(1)}px`);
      el.style.setProperty("--h", `${size.high[0].toFixed(1)}px`);
      el.style.setProperty("--h1", `${size.high[1].toFixed(1)}px`);
      lay();
    };
    el.dataset.live = "";
    el.scrollLeft = 0;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.45 });
    io.observe(el);

    // a finger or the mouse takes the row along
    let hold: { x: number; at: number; id: number; on: boolean; v: number; t: number; last: number } | null = null, dragged = false;
    const down = (e: PointerEvent) => {
      dragged = false;
      if (!e.button) hold = { x: e.clientX, at: w.at, id: e.pointerId, on: false, v: 0, t: e.timeStamp, last: e.clientX };
    };
    const drag = (e: PointerEvent) => {
      if (!hold || e.pointerId !== hold.id || !size) return;
      const dx = e.clientX - hold.x;
      if (!hold.on) {
        if (Math.abs(dx) < 7) return;
        hold.on = dragged = true;
        hold.at = w.at;
        hold.x = e.clientX;
        el.setPointerCapture(e.pointerId);
        cancelAnimationFrame(raf);
        raf = 0;
        setAuto(false);
        return;
      }
      const step = Math.max(180, box(1, size).x);
      hold.v = hold.v * 0.5 + ((hold.last - e.clientX) / step / Math.max(0.004, (e.timeStamp - hold.t) / 1000)) * 0.5;
      Object.assign(hold, { t: e.timeStamp, last: e.clientX });
      w.at = hold.at - dx / step;
      lay();
    };
    const up = (e: PointerEvent) => {
      if (!hold || e.pointerId !== hold.id) return;
      const { on, v, at } = hold;
      hold = null;
      if (!on) return;
      const to = Math.round(Math.max(at - 1, Math.min(at + 1, w.at + Math.max(-0.6, Math.min(0.6, v * 0.18)))));
      w.speed = Math.max(-6, Math.min(6, v));
      setNow(((to % all) + all) % all);
      move.current(to);
    };
    // the end of a drag is not a click
    const click = (e: MouseEvent) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, [all, reduced]);

  const runs = auto && !reduced;
  useEffect(() => {
    if (!runs || !seen || rest) return;
    const id = window.setTimeout(() => go(1), STAY);
    return () => window.clearTimeout(id);
  }, [runs, seen, rest, now, go]);

  const choose = (by: number) => { setAuto(false); go(by); };
  return (
    <div role="region" aria-roledescription="carousel" aria-label="Clients and their projects" className={styles.whole} onPointerEnter={(e) => { if (e.pointerType === "mouse") setRest(true); }} onPointerLeave={() => setRest(false)} onFocus={() => setRest(true)} onBlur={() => setRest(false)}>
      <div ref={stage} className={styles.stage} aria-live={runs ? "off" : "polite"}>
        <svg className={styles.thread} aria-hidden><path ref={path} /></svg>
        {slides.map((s, i) => {
          const d = away(i, now, all);
          return (
            <div key={s.loud} data-slide role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${all}`} aria-hidden={d ? true : undefined} className={styles.card} data-now={d ? undefined : ""} onClick={d && Math.abs(d) < 3 ? () => choose(d) : undefined}>
              <div className={styles.panel} inert={!!d}>
                <div className={styles.said}>
                  <p className={styles.client}>{s.client}</p>
                  {s.quote ? (
                    <blockquote><strong>“{s.loud}</strong> <em>{s.rest}”</em></blockquote>
                  ) : (
                    <p className={styles.made}><strong>{s.loud}</strong> {s.rest}</p>
                  )}
                  <div className={styles.who}>
                    <p><b>{s.name}</b> <span>{s.role}</span></p>
                    <Link href={s.href} aria-label={`See the project for ${s.client}`}><ArrowRight size={18} aria-hidden /></Link>
                  </div>
                </div>
              </div>
              <div className={styles.view}>
                <Image src={s.picture.src} alt={s.picture.alt} width={1536} height={1024} loading="lazy" draggable={false} sizes="(max-width: 767px) 130vw, 60vw" style={{ objectPosition: s.picture.at }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.keys}>
        <button type="button" onClick={() => choose(-1)} aria-label="Previous slide"><ArrowLeft size={18} aria-hidden /></button>
        {!reduced && <button type="button" onClick={() => setAuto((v) => !v)} aria-label={auto ? "Pause the slides" : "Play the slides"}>{auto ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}</button>}
        <button type="button" onClick={() => choose(1)} aria-label="Next slide"><ArrowRight size={18} aria-hidden /></button>
      </div>
    </div>
  );
}
