"use client";

import { useEffect, useRef } from "react";
import { dayStory } from "@/lib/content";
import { useInView, useScrollProgress } from "@/lib/hooks";
import { follow } from "@/lib/follow";
import styles from "./DayStory.module.css";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const MOMENTS = dayStory.moments;
const N = MOMENTS.length;
const MINUTES = MOMENTS.map((m) => Number(m.at.slice(0, 2)) * 60 + Number(m.at.slice(3)));
/** the picture opens over the first part of the scroll and closes over the last; the day runs between */
const OPEN = 0.12;
const CLOSE = 0.93;

/**
 * One street, one business, one day. The picture opens out of a capsule, like the ones in the sentence
 * above it, until it fills the screen; then scrolling is time, and the light, the traffic and the clock
 * move from before dawn to late at night while each moment says what the systems are doing.
 * Five renders of one scene from one camera, so crossfading them reads as the light changing.
 * With reduced motion it is one still picture with all five moments listed.
 */
export function DayStory() {
  const [track, progress] = useScrollProgress<HTMLDivElement>("pinned");
  const [view, near] = useInView<HTMLElement>("200px");
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLParagraphElement>(null);
  const layers = useRef<(HTMLImageElement | null)[]>([]);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!near || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let p = progress.current ?? 0;
    let last = -1;
    let then = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - then) / 1000);
      then = now;
      p = follow(p, progress.current ?? 0, dt, 6, 0.3);
      if (Math.abs(p - last) < 0.00005) return;
      last = p;
      const el = stage.current;
      if (!el) return;
      const open = smooth(0, OPEN, p);
      const close = smooth(CLOSE, 1, p);
      el.style.setProperty("--open", open.toFixed(4));
      el.style.setProperty("--close", close.toFixed(4));
      // which moment, and how far through it: each holds, then the light moves on
      const day = clamp((p - OPEN) / (CLOSE - OPEN));
      const at = Math.min(N - 0.0001, day * N);
      const i = Math.floor(at);
      const f = at - i;
      el.style.setProperty("--day", day.toFixed(4));
      // how dark the picture is now (by day, the words turn to ink over its light hours)
      const dark = i === 0 ? 1 - smooth(0.62, 0.95, f) : i === 2 ? smooth(0.62, 0.95, f) : i === 1 ? 0 : 1;
      el.style.setProperty("--dark", dark.toFixed(3));
      if (dark > 0.5 !== "night" in el.dataset) {
        if (dark > 0.5) el.dataset.night = "";
        else delete el.dataset.night;
        // the picture can change after the scroll has stopped: tell the skip control
        window.dispatchEvent(new Event("vl:tone"));
      }
      layers.current.forEach((img, k) => {
        if (img && k) img.style.opacity = String(k <= i ? 1 : k === i + 1 ? smooth(0.62, 1, f) : 0);
      });
      const shown = p > OPEN * 0.7 && p < CLOSE + 0.03 ? (f > 0.86 && i < N - 1 ? i + 1 : i) : -1;
      items.current.forEach((li, k) => {
        if (!li) return;
        if (k === shown) li.dataset.on = "";
        else delete li.dataset.on;
        if (k > shown) li.dataset.next = "";
        else delete li.dataset.next;
      });
      const from = MINUTES[i];
      const m = Math.round(i < N - 1 ? from + (MINUTES[i + 1] - from) * smooth(0.45, 1, f) : from);
      if (clock.current) clock.current.textContent = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [near, progress]);

  return (
    <section ref={view} data-scene="dust" data-ambient="0.5" data-pin aria-labelledby="day-title">
      <div ref={track} className={styles.track}>
        <div className={styles.screen}>
          <h2 id="day-title" className={`t-section ${styles.title}`}>{dayStory.title}</h2>
          <div ref={stage} className={styles.stage}>
            <div className={styles.picture}>
              {MOMENTS.map((m, i) => (
                // one fixed file per moment, shared with the welcome's preload, so the optimiser is not used
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={m.id}
                  ref={(el) => { layers.current[i] = el; }}
                  src={`/images/day/${m.id}.webp`}
                  width={1920}
                  height={1080}
                  decoding="async"
                  loading={near ? "eager" : "lazy"}
                  alt={i ? "" : "A model of a street: a shop, an office and a warehouse, seen from before dawn until night."}
                />
              ))}
            </div>
            <div className={styles.shade} aria-hidden />
            <div className={styles.air} aria-hidden />
            <div className={`container-x ${styles.copy}`}>
              <p ref={clock} className={styles.clock} aria-hidden>{MOMENTS[0].at}</p>
              <ol className={styles.moments}>
                {MOMENTS.map((m, i) => (
                  <li key={m.id} ref={(el) => { items.current[i] = el; }} data-next="">
                    <p className="sr-only">{m.at}</p>
                    <h3 className="t-section">{m.title}</h3>
                    <p className="t-lead">{m.body}</p>
                  </li>
                ))}
              </ol>
              <div className={styles.rail} aria-hidden><span /></div>
              <p className={styles.note}>{dayStory.note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
