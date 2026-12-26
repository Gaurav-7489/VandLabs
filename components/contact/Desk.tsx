"use client";

import { useEffect, useRef, useState } from "react";
import { soft } from "@/lib/pen";
import { fade, playScene, span } from "@/lib/scene";
import scene from "@/components/divisions/StudioScene.module.css";
import { NOTES } from "./notes";
import styles from "./Desk.module.css";

const SCREENS = 3.3;
const STEPS = [
  { head: "We read it.", line: "A person on the team reads your message, not an autoresponder.", at: [-1, 0.95] },
  { head: "We reply.", line: "With questions, or a suggestion for a short call to understand the problem.", at: [1.12, 2.02] },
  { head: "We propose.", line: "A written scope, approach and cost, so you can decide before any work starts.", at: [2.2, 99] },
];
const PLAN = [["Scope", "What we build, and what we leave out."], ["Approach", "What comes first, and who does what."], ["Cost", "What it costs, before anything starts."]];

/** A few words in our handwriting. */
function Note({ note, className }: { note: keyof typeof NOTES; className?: string }) {
  const [d, w] = NOTES[note];
  return <svg viewBox={`-6 -80 ${w + 12} 110`} className={className}><path d={soft(d)} pathLength={1} /></svg>;
}

/** What happens to the letter here: it is read, answered with questions, and then there is a proposal. Shows the visitor's own words, once there are some. */
export function Desk() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState("");

  useEffect(() => {
    const read = (e: Event) => { const t = e.target as HTMLTextAreaElement; if (t.name === "message") setOwn(t.value.trim()); };
    document.addEventListener("input", read);
    return () => document.removeEventListener("input", read);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = stage.current!, steps = Array.from(box.querySelectorAll<HTMLElement>("[data-step]"));
    const set = (k: string, v: number) => box.style.setProperty(k, v.toFixed(4));
    const draw = (at: number) => {
      const u = at * SCREENS;
      steps.forEach((n, i) => {
        const [a, b] = STEPS[i].at, come = span(u, a, a + 0.18), go = span(u, b, b + 0.16);
        fade(n, come * (1 - go));
        n.style.transform = `translateY(${((1 - come) * 30 - go * 24).toFixed(1)}px)`;
      });
      set("--read", span(u, 0.1, 0.8));
      [0, 1, 2].forEach((i) => set(`--ask${i}`, span(u, 1.08 + i * 0.27, 1.42 + i * 0.27)));
      set("--plan", span(u, 2.06, 2.62));
      [0, 1, 2].forEach((i) => set(`--row${i}`, span(u, 2.45 + i * 0.13, 2.72 + i * 0.13)));
      set("--yours", span(u, 2.85, 3.2));
    };
    return playScene({ track: track.current!, view: box, measure: () => {}, draw, top: 0.3 });
  }, []);

  const cut = own.length > 230 ? `${own.slice(0, 230).replace(/\s+\S*$/, "")} …` : own, first = cut.match(/^[\s\S]{8,110}?[.!?\n]/)?.[0] ?? cut.slice(0, 60);
  return (
    <section id="next" ref={track} data-ambient="0" data-pin="" aria-labelledby="next-title" className={scene.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={`${scene.stage} ${styles.desk}`}>
        <h2 id="next-title" className="sr-only">What happens to your letter</h2>
        <div className={styles.table} aria-hidden>
          <div className={`${styles.paper} ${styles.letter}`}>
            <p className={styles.which}>{own.length > 19 ? "Your letter" : "An example"}</p>
            <p className={styles.hello}>Hello VandLabs,</p>
            {own.length > 19 ? <p className={styles.own}><mark>{first}</mark>{cut.slice(first.length)}</p> : (
              <p>orders come in by phone, WhatsApp and email. Two people type all of it into one sheet, and <mark>every week something gets lost.</mark> We want <mark>one place for every order.</mark></p>
            )}
            <div className={styles.notes}><Note note="tried" /><Note note="who" /><Note note="call" /></div>
          </div>
          <div className={`${styles.paper} ${styles.plan}`}>
            <p className={styles.hello}>Our proposal</p>
            <dl>{PLAN.map(([t, b], i) => <div key={t} style={{ ["--k" as string]: `var(--row${i}, 1)` }}><dt>{t}</dt><dd>{b}</dd></div>)}</dl>
            <div className={styles.yours}><Note note="you" /></div>
          </div>
        </div>
        <ol className={scene.steps}>
          {STEPS.map((s) => <li key={s.head} data-step><h3 className="t-display">{s.head}</h3><p className="t-lead">{s.line}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
