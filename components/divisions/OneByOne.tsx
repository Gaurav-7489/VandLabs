"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { clamp, fade, mix, playScene, span } from "@/lib/scene";
import styles from "./OneByOne.module.css";

const SCREENS = 2.6;
/* One morning's mail at a made-up shop: what it says, and what kind it is. */
const KINDS = ["Where is my order?", "An invoice", "Opening hours", "Something new"];
const MAIL: [string, number][] = [
  ["Where is my order?", 0], ["Could I have the invoice again?", 1], ["Has it shipped yet?", 0], ["Are you open on Saturday?", 2], ["Can you engrave it?", 3], ["When will it arrive?", 0],
  ["Is my parcel on its way?", 0], ["I need a receipt for taxes.", 1], ["How late are you open?", 2], ["Any news about my order?", 0], ["We need forty for a wedding.", 3], ["It should have come yesterday.", 0],
  ["Please send the bill to accounting.", 1], ["Is there a tracking number?", 0], ["Open on the holiday?", 2], ["Where is my package?", 0], ["The lid arrived broken.", 3], ["Invoice for March, please.", 1],
  ["Did you get my order?", 0], ["Do you close for lunch?", 2], ["Is it out for delivery?", 0], ["Wrong name on the invoice.", 1], ["Do you ship to Canada?", 3], ["Still waiting for my order.", 0],
];
const COUNT = KINDS.map((_, k) => MAIL.filter((m) => m[1] === k).length);
const ORDER = MAIL.map(([, k], i) => MAIL.slice(0, i).filter((m) => m[1] === k).length);

/** The same mail, twice: answered one by one, then seen all at once. Two services, one morning. */
export function OneByOne() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current, view = stage.current;
    if (!el || !view) return;
    const q = (s: string) => Array.from(view.querySelectorAll<HTMLElement>(s));
    const [field] = q("[data-field]"), cards = q("[data-mail]"), names = q("[data-kind]"), texts = q("[data-text]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 1, Hh = 1, cw = 1, ch = 1, cols = 4, gap = 12, d = 20, foot = 80, wide = true, run = 0;
    const measure = () => {
      W = field.clientWidth;
      Hh = field.clientHeight;
      wide = window.innerWidth > window.innerHeight;
      cols = W > 700 ? 4 : W > 460 ? 3 : 2;
      gap = W > 700 ? 14 : 8;
      cw = (W - gap * (cols - 1)) / cols;
      const rows = Math.ceil(MAIL.length / cols);
      ch = clamp((Hh - gap * (rows - 1)) / rows, 62, 104);
      run = Math.max(0, rows * (ch + gap) - gap - Hh); // more than fits: the pile passes by
      foot = wide ? 92 : 76;
      d = Math.min((Hh - foot) / 11 - 6, W / 4 - 12, 46);
      cards.forEach((n) => { n.style.width = `${cw}px`; n.style.height = `${ch}px`; });
      names.forEach((n, k) => { n.style.left = `${((k + 0.5) / 4) * W}px`; n.style.top = `${Hh - foot + 14}px`; n.style.width = `${W / 4 - 8}px`; });
    };
    const draw = (at: number) => {
      const u = still ? 0 : at * SCREENS, pass = span(u, 0, 1.0);
      cards.forEach((n, i) => {
        const kind = MAIL[i][1], late = (ORDER[i] + kind * 2) * 0.022, k = span(u, 1.0 + late, 1.42 + late), read = span(u, 0.05 + i * 0.028, 0.16 + i * 0.028);
        const ax = (i % cols) * (cw + gap) + cw / 2, ay = Math.floor(i / cols) * (ch + gap) + ch / 2 - run * pass;
        const bx = ((kind + 0.5) / 4) * W, by = Hh - foot - (ORDER[i] + 0.5) * (d + 6);
        const x = mix(ax, bx, k), y = mix(ay, by, k) - Math.sin(k * Math.PI) * 26, cx = mix(0, (cw - d) / 2, k), cy = mix(0, (ch - d) / 2, k);
        n.style.transform = `translate(${(x - cw / 2).toFixed(1)}px,${(y - ch / 2).toFixed(1)}px)`;
        n.style.clipPath = `inset(${cy.toFixed(1)}px ${cx.toFixed(1)}px round ${mix(12, d / 2, k).toFixed(1)}px)`;
        n.style.setProperty("--words", clamp(1 - k * 2.4).toFixed(3));
        n.toggleAttribute("data-read", read > 0.5);
        n.style.setProperty("--hot", kind === 0 ? span(u, 1.85, 2.05).toFixed(3) : "0");
        n.style.setProperty("--ball", span(k, 0.35, 0.9).toFixed(3));
      });
      const shown = span(u, 1.4, 1.65);
      names.forEach((n) => { n.style.opacity = shown.toFixed(3); });
      if (still) return;
      const [one, all, last] = texts, a = span(u, 0.95, 1.12), b = span(u, 1.2, 1.4), c = span(u, 1.8, 1.96), e = span(u, 2.02, 2.2);
      fade(one, 1 - a);
      fade(all, b * (1 - c));
      fade(last, e);
      one.style.transform = `translateY(${(-a * 24).toFixed(1)}px)`;
      all.style.transform = `translateY(${((1 - b) * 28 - c * 24).toFixed(1)}px)`;
      last.style.transform = `translateY(${((1 - e) * 28).toFixed(1)}px)`;
    };
    return playScene({ track: el, view, measure, draw, top: 0.4, watch: [field] });
  }, []);

  return (
    <section ref={track} id="services" aria-labelledby="one-title" data-pin="" data-ambient="0" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.texts}>
          <div data-text data-seen={0}>
            <h2 id="one-title" className="t-display">One by one.</h2>
            <p className="t-lead">AI reads each message, answers what is routine, and brings you the ones that are new.</p>
            <Link href="/services/ai-automation" className="text-link">AI and automation <span className="arrow" aria-hidden>↗</span></Link>
          </div>
          <div data-text data-seen={1.6 / SCREENS}>
            <h2 className="t-display">All at once.</h2>
            <p className="t-lead">Data and business intelligence takes the same mail and shows what it has in common.</p>
            <Link href="/services/data-intelligence" className="text-link">Data and BI <span className="arrow" aria-hidden>↗</span></Link>
          </div>
          <div data-text>
            <h2 className="t-display">{COUNT[0] === 11 ? "Eleven" : COUNT[0]} asked the same.</h2>
            <p className="t-lead">You can answer them faster. Or you put the delivery date where people look for it, and they never have to ask.</p>
          </div>
        </div>
        <div data-field className={styles.field} role="img" aria-label={`Illustration: ${MAIL.length} messages from one morning, sorted by what they are about. ${KINDS.map((k, i) => `${k} ${COUNT[i]}`).join(". ")}.`}>
          {MAIL.map(([t, k], i) => (
            <div key={i} data-mail data-new={k === 3 ? "" : undefined} className={styles.mail}><span>{t}</span><b>{k === 3 ? "For you" : "Answered"}</b></div>
          ))}
          {KINDS.map((k, i) => <div key={k} data-kind className={styles.kind}><b>{COUNT[i]}</b><span>{k}</span></div>)}
        </div>
        <p className={`demo-label ${styles.note}`}>Illustrative. The shop and its mail are made up.</p>
      </div>
    </section>
  );
}
