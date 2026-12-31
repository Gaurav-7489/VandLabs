"use client";

import { useEffect, useRef } from "react";
import { SplitHeading } from "@/components/motion";
import { clamp, ease } from "@/lib/scene";
import styles from "./Limits.module.css";

/* Word for word from their page "How it works". */
const DOES = [
  "Explains processes in plain language.",
  "Identifies the relevant service and next steps.",
  "Checks your documents and fills in your forms.",
  "Helps you book your appointment, with a checklist for the day.",
  "Makes your phone photo upload-ready.",
  "Communicates clearly throughout.",
];
const DOES_NOT = [
  "Process applications or make official decisions.",
  "Guarantee approvals, outcomes or timelines.",
  "Represent customers before authorities.",
  "Provide legal or immigration-law advice.",
  "Act on behalf of any embassy or consulate.",
];

/** Every promise starts at the line, and then steps away to its side. */
export function Limits() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("li"));
    const line = el.querySelector<HTMLElement>("[data-line]")!;
    let raf = 0;
    const at = items.map(() => 0);
    const shift: number[] = [];
    const tops: number[] = [];
    const size = () => {
      const o = el.getBoundingClientRect();
      items.forEach((n, i) => {
        n.style.transform = "none";
        const r = n.getBoundingClientRect();
        // from its place to the line, and never over it: the two sides take turns, so they would lie on each other
        const middle = o.left + o.width / 2;
        shift[i] = r.left < middle ? Math.max(0, middle - 10 - r.right) : Math.min(0, middle + 10 - r.left);
        tops[i] = r.top - o.top;
      });
    };
    const frame = () => {
      const o = el.getBoundingClientRect(), h = window.innerHeight;
      items.forEach((n, i) => {
        const to = clamp((h * 0.86 - o.top - tops[i]) / (h * 0.34));
        at[i] += (to - at[i]) * 0.12;
        const go = ease(at[i] * 1.5 - 0.5);
        n.style.transform = `translateX(${(shift[i] * (1 - go)).toFixed(1)}px) rotate(${((1 - go) * (i % 2 ? 2.2 : -2.2)).toFixed(2)}deg)`;
        n.style.opacity = ease(at[i] * 3).toFixed(3);
      });
      line.style.transform = `scaleY(${clamp((h * 0.8 - o.top) / o.height).toFixed(4)})`;
      raf = requestAnimationFrame(frame);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    }, { rootMargin: "20% 0px" });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <section id="limits" aria-labelledby="limits-title" data-ambient="0.2" className={styles.limits}>
      <div className="container-x">
        <SplitHeading as="h2" id="limits-title" className="t-display max-w-[13ch]" text="It also says where" accent="their help stops." />
      </div>
      <div ref={root} className={styles.sides}>
        <i data-line className={styles.line} aria-hidden />
        <div className={styles.side}>
          <h3 className="t-h2">SimplYes does</h3>
          <ul>{DOES.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <div className={styles.side}>
          <h3 className="t-h2">SimplYes does not</h3>
          <ul>{DOES_NOT.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </div>
      <p className="container-x mt-14 text-[17px] text-mute md:mt-20">Word for word from their page on how it works.</p>
    </section>
  );
}
