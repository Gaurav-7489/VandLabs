"use client";

import { useEffect, useId, useRef, useState } from "react";
import { bandLabels, bandOf, reviewPrompts } from "@/lib/products-stock";
import { clamp, ease } from "@/lib/scene";
import { Switch } from "@/components/products/Switch";
import styles from "./Ageing.module.css";

const DAYS = 120;
const CAR_W = 2610; // the car's picture in photo pixels
const TYRE = 186;
const REPRICED = 7;

/** The lit part of the moon, drawn in a circle of radius 100, for a phase from 0 (new) through 0.5 (full). */
const moonPath = (phase: number) => {
  const c = Math.cos(phase * Math.PI * 2);
  const waxing = phase < 0.5;
  const rx = Math.abs(c) * 100;
  return `M100 0A100 100 0 0 ${waxing ? 1 : 0} 100 200A${rx} 100 0 0 ${(waxing ? c > 0 : c <= 0) ? 0 : 1} 100 0Z`;
};

const quiet = (age: number, repriced: boolean) =>
  bandOf(age) === 0 ? "The first 30 days are left alone." : repriced ? `The price was changed ${REPRICED} days ago. It is left alone for 21 days.` : "";

/**
 * The car nobody bought. It is dragged through its days in stock, and the product's own ageing rules
 * answer next to it. The moon behind it goes through its phases, so a month looks like a month.
 */
export function Ageing() {
  const [day, setDay] = useState(0);
  const [asked, setAsked] = useState(false);
  const [repriced, setRepriced] = useState(false);
  const [missing, setMissing] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const past = useRef<HTMLSpanElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const goal = useRef(0);
  const wake = useRef(() => {});
  const touched = useRef(false);
  const id = useId();

  const to = (d: number) => {
    goal.current = d;
    setDay(Math.round(d));
    wake.current();
  };

  useEffect(() => {
    const st = stage.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wheels = car.current!.querySelectorAll<HTMLElement>("[data-wheel]");
    let raf = 0;
    let last = 0;
    let at = goal.current;
    let travel = 1, w = 1, cw = 1, carW = 1;
    const place = () => {
      const t = at / DAYS;
      const x = t * travel;
      car.current!.style.transform = `translate3d(${x}px,0,0)`;
      const turn = `rotate(${((x / (carW / CAR_W) / TYRE) * 57.2958) % 360}deg)`;
      wheels.forEach((e) => (e.style.transform = turn));
      car.current!.style.filter = `saturate(${1 - t * 0.62}) brightness(${1 - t * 0.13})`;
      card.current!.style.transform = `translate3d(${clamp(x + carW / 2 - cw / 2, 0, Math.max(0, w - cw))}px,0,0)`;
      past.current!.style.transform = `scaleX(${t})`;
      lit.current!.setAttribute("d", moonPath((0.12 + at / 29.53) % 1));
    };
    const size = () => {
      if (!st.isConnected) return; // the reader has just left the page
      w = st.clientWidth;
      carW = car.current!.offsetWidth;
      cw = card.current!.offsetWidth;
      travel = w - carW;
      place();
    };
    const frame = (now: number) => {
      if (!st.isConnected) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      at += (goal.current - at) * (still ? 1 : 1 - Math.exp(-dt * 9));
      const there = Math.abs(goal.current - at) < 0.02;
      if (there) at = goal.current;
      place();
      raf = there ? 0 : requestAnimationFrame(frame);
      if (there) last = 0;
    };
    wake.current = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const ro = new ResizeObserver(size);
    ro.observe(st);
    size();

    // the first time it is seen, it drives off by itself, so that it is clear what it does
    let show = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const from = performance.now();
      const run = (now: number) => {
        if (touched.current) return;
        const p = still ? 1 : clamp((now - from - 350) / 3000);
        to(ease(p) * 47);
        if (p < 1) show = requestAnimationFrame(run);
      };
      show = requestAnimationFrame(run);
    }, { threshold: 0.6 });
    io.observe(st);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(show);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const prompts = reviewPrompts({ age: day, enquiries: asked ? 1 : 0, openEnquiries: asked ? 1 : 0, sincePriceChange: repriced ? REPRICED : null, issues: missing ? ["No photographs"] : [] });
  const switches = [
    { on: asked, set: setAsked, text: "Someone is asking about it" },
    { on: repriced, set: setRepriced, text: `The price was changed ${REPRICED} days ago` },
    { on: missing, set: setMissing, text: "It has no photograph" },
  ];

  return (
    <section id="ageing" aria-labelledby="ageing-title" className={styles.sky} data-ambient="0">
      <svg viewBox="0 0 200 200" className={styles.moon} aria-hidden>
        <defs>
          <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.4" /></filter>
          <mask id={`${id}-lit`}><path ref={lit} fill="#fff" filter={`url(#${id}-soft)`} d={moonPath(0.12)} /></mask>
        </defs>
        <circle cx="100" cy="100" r="98.5" className={styles.dim} />
        <image href="/images/products/automotive/moon.webp" width="200" height="200" mask={`url(#${id}-lit)`} />
      </svg>
      <div className={`container-x ${styles.words}`}>
        <h2 id="ageing-title" className="t-display">What if it doesn’t sell?</h2>
        <p className="t-lead">Drag the car through the days. The advice comes from the product’s own rules, running here on this page.</p>
      </div>
      <div className="container-x">
        <div ref={stage} className={styles.stage}>
          <div ref={card} className={styles.card}>
            <p className={styles.days}><b>{day}</b> {day === 1 ? "day" : "days"} in stock</p>
            <p className={styles.band}>{bandLabels[bandOf(day)]}, with ₹32.98 lakh tied up in it</p>
            <div className={styles.prompts} aria-live="polite">
              {prompts.length ? prompts.map((p) => (
                <div key={p.action} className={styles.prompt}>
                  <h3>{p.action}</h3>
                  <p>{p.reason}</p>
                  <ul>{p.evidence.filter((e) => !/^\d+ days in stock$/.test(e)).map((e) => <li key={e}>{e}</li>)}</ul>
                </div>
              )) : (
                <div key="none" className={styles.prompt}>
                  <h3>Nothing to do</h3>
                  <p>{quiet(day, repriced)}</p>
                </div>
              )}
            </div>
          </div>
          <div className={styles.lane}>
            <div className={styles.road} aria-hidden />
            <input
              type="range" min={0} max={DAYS} step={1} value={day} className={styles.range} aria-label="Days in stock" aria-valuetext={`${day} days, ${bandLabels[bandOf(day)]}`}
              onPointerDown={() => { touched.current = true; }}
              onChange={(e) => { touched.current = true; to(Number(e.target.value)); }}
            />
            <div ref={car} className={styles.car} aria-hidden>
              <i className={styles.rear} data-wheel />
              <i className={styles.front} data-wheel />
            </div>
          </div>
          <div className={styles.ruler} aria-hidden>
            <span ref={past} className={styles.past} />
            {[30, 60, 90, 120].map((d) => <span key={d} className={styles.mark} style={{ left: `${(d / DAYS) * 100}%` }}>{d}</span>)}
          </div>
        </div>
        <div className={styles.controls}>
          {switches.map((s) => (
            <Switch key={s.text} on={s.on} set={s.set}>{s.text}</Switch>
          ))}
        </div>
        <p className={styles.note}>The rules ask a person to look. They never change a price.</p>
      </div>
    </section>
  );
}
