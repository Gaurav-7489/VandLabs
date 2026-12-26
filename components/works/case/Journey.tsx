"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Reveal, SplitHeading } from "@/components/motion";
import { layStrand } from "@/lib/strand";
import styles from "./Journey.module.css";

/* The five steps as their own site words them, with the person who acts at each. */
const STEPS = [
  { title: "Message us", body: "On WhatsApp, with your service and city.", who: "you" },
  { title: "We find your route", body: "The right service, mission and checklist.", who: "them" },
  { title: "We check and prepare", body: "Documents, forms and your photo.", who: "both" },
  { title: "We book your appointment", body: "With a checklist for the day.", who: "them" },
  { title: "You submit", body: "A complete application. Decisions stay with the authorities.", who: "you" },
] as const;
const WHO = { you: "Your turn", them: "SimplYes' turn", both: "Both of you" };

/** One thread goes back and forth between the customer and SimplYes, so it is always clear whose turn it is. */
export function Journey() {
  const lanes = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  useEffect(() => layStrand({
    root: lanes.current!,
    paths: [line.current!],
    tip: 0.62,
    build: (box, w, h) => {
      const at = Array.from(lanes.current!.querySelectorAll("[data-spot]")).map(box);
      const said = Array.from(lanes.current!.querySelectorAll("[data-said]")).map(box);
      let x = w / 2, y = 0, d = `M${x} 0`;
      at.forEach((s, i) => {
        const top = s.y + s.h * 0.3, bend = Math.max(60, (top - y) * 0.55);
        d += ` C${x} ${y + bend} ${s.cx} ${top - bend} ${s.cx} ${top} V${s.y + s.h * 0.72}`;
        x = s.cx;
        y = s.y + s.h * 0.72;
        // words that stand under the picture are passed on their free side
        const t = said[i];
        if (t.y < s.b - s.h * 0.2 && t.cx !== s.cx && Math.abs(t.cx - s.cx) > s.w * 0.6) return;
        const side = STEPS[i].who === "them" ? Math.max(4, t.x - 34) : Math.min(w - 4, t.r + 34);
        const from = Math.max(y + 40, t.y - 10);
        d += ` C${x} ${y + 60} ${side} ${from - 40} ${side} ${from} V${t.b - 10}`;
        x = side;
        y = t.b - 10;
      });
      return { d: `${d} C${x} ${y + 120} ${w / 2} ${h - 120} ${w / 2} ${h}` };
    },
  }), []);

  return (
    <section id="journey" aria-labelledby="journey-title" data-ambient="0.35" className={styles.journey}>
      <div className="container-x">
        <SplitHeading as="h2" id="journey-title" className="t-display max-w-[11ch]" text="It is always clear" accent="whose turn it is." />
        <Reveal as="p" delay={0.1} className="t-lead mt-7 max-w-[42ch]">Their site explains the way in five steps, and each step says who has to act. Follow the thread.</Reveal>
      </div>
      <div ref={lanes} className={styles.lanes}>
        <p className={styles.turn} aria-hidden>
          <span data-side="you">You</span>
          <i />
          <span data-side="them">SimplYes</span>
        </p>
        <svg className={styles.line} aria-hidden><path ref={line} /></svg>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.title} data-knot data-who={s.who} className={styles.step}>
              <span data-spot className={styles.picture}>
                <Image src={`/images/work/simplyes/step-${i + 1}.webp`} alt="" width={840} height={722} sizes="(min-width: 900px) 36vw, 66vw" loading="lazy" />
              </span>
              <span data-said className={styles.words}>
                <span className="sr-only">{WHO[s.who]}: </span>
                <h3 className="t-h2">{s.title}</h3>
                <p className="t-lead">{s.body}</p>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
