"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ProductPicture } from "@/lib/content";
import { clamp, mix, span } from "@/lib/scene";
import { Guarded } from "@/components/three/Guarded";
import { usePointer, useSceneGate } from "@/components/three/gate";
import type { Mood } from "@/components/three/AriaScene";
import { Shot } from "@/components/products/Shot";
import { Reveal, SplitHeading } from "@/components/motion";
import { AriaFace } from "./AriaFace";
import { YourTurn } from "./YourTurn";
import { drawVoice, type Voice } from "./voice";
import styles from "./CallScene.module.css";

const AriaScene = dynamic(() => import("@/components/three/AriaScene"), { ssr: false });

/** What the reader's own call asks of her face and of the line. */
export type Turn = { talk: number; listen: number; glad: number };

export type Call = {
  story: { who: "aria" | "you"; text: string }[];
  /** where she found the price */
  brochure: { page: number; title: string; lines: string[] };
  /** the card beside the words: one after each thing the customer has said */
  learned: ProductPicture[];
  after: { message: ProductPicture; meeting: ProductPicture };
  hard: { from: string; ask: string; answer: string; why: string; picture: ProductPicture }[];
};

function Line({ who, name, text, children }: { who: "aria" | "you"; name: string; text: string; children?: ReactNode }) {
  const words = text.split(" ");
  return (
    <li data-who={who} className={styles.line}>
      <span className={styles.who}>{name}</span>
      <p data-words-of={who} data-n={words.length}>{words.map((w, i) => <span key={i} style={{ ["--i" as string]: i }}>{w} </span>)}</p>
      {children}
    </li>
  );
}

/**
 * One phone call. The words rise out of the voice line at the foot of the window and are spoken as they
 * are scrolled; Aria's mouth, her ears and the line follow whoever is speaking. Then a few hard questions,
 * and then the reader takes the customer's place. Nothing here makes a sound.
 */
export function CallScene({ call, children }: { call: Call; children: ReactNode }) {
  const { story, brochure, learned, after: written, hard: questions } = call;
  const pictures = [...learned, ...questions.map((h) => h.picture)], lines = story.length, asked = questions.length;
  const section = useRef<HTMLElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const after = useRef<HTMLDivElement>(null);
  const hard = useRef<HTMLDivElement>(null);
  const yours = useRef<HTMLDivElement>(null);
  const aria = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const roof = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const line = useRef<HTMLCanvasElement>(null);
  const mood = useRef<Mood>({ talk: 0, listen: 0, glad: 0, ring: 1, x: -0.3, y: 0 });
  const turn = useRef<Turn>({ talk: 0, listen: 0, glad: 0 });
  const [card, setCard] = useState(0);
  const [here, setHere] = useState(false);
  const pointer = usePointer();
  const [gate, scene] = useSceneGate<HTMLDivElement>("100px");
  const flat = scene.fallback || scene.reduced;

  const ready = useCallback(() => setHere(true), []);
  const act = useCallback((t: Partial<Turn>) => { Object.assign(turn.current, t); }, []);

  useEffect(() => {
    const el = section.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const said = Array.from(el.querySelectorAll<HTMLElement>("[data-words-of]"));
    const header = document.querySelector(".site-header");
    const cv = line.current!, pen = cv.getContext("2d")!;
    const voice: Voice = { level: 0, who: 0, ring: 1 };
    const seen = { card: 0, lid: 0 };
    let W = 1, H = 1, tall = false, seat = 1, start = 1, clear = 0, cw = 1, ch = 1, size = 1, low = 0, raf = 0, last = 0, t = 0, was = -1;
    const measure = () => {
      W = window.innerWidth;
      H = front.current!.clientHeight;
      tall = window.matchMedia("(max-width: 899px) and (max-aspect-ratio: 23/20)").matches;
      size = aria.current!.offsetWidth;
      seat = cards.current!.offsetLeft + cards.current!.offsetWidth / 2; // above the card
      low = words.current!.offsetHeight;
      // her antenna stays under the title, or beside it on a low window
      const text = (e: Element) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      const title = text(words.current!.querySelector("h1")!), unit = size / 3.69;
      const under = H * 0.7 - unit * 1.75 > title.bottom + window.scrollY - title.height * 0.12;
      start = under ? W * 0.7 : Math.min(Math.max(W * 0.735, title.right + unit * 0.32), W - unit * 1.5);
      // and the line stays out of the words
      clear = !tall && low > H * 0.7 - 30 ? text(words.current!.querySelector("p")!).right + 24 : 0;
      const d = Math.min(window.devicePixelRatio || 1, 1.6);
      cw = cv.clientWidth;
      ch = cv.clientHeight;
      cv.width = Math.round(cw * d);
      cv.height = Math.round(ch * d);
      pen.setTransform(d, 0, 0, d, 0, 0);
    };
    const place = (dt: number) => {
      t += dt;
      const near = (to: number, from: number, rate: number) => from + (to - from) * (1 - Math.exp(-dt * rate));
      const top = (e: HTMLElement) => (H - e.getBoundingClientRect().top) / H; // 0 at the foot of the window, 1 at its top
      const u = top(el) - 1;
      // who is speaking: the last line that has begun and is not finished
      let who = -1, heard = 0;
      said.forEach((e, i) => {
        const r = e.getBoundingClientRect(), his = e.dataset.wordsOf === "you";
        if (r.top > H * 1.1 || r.bottom < -H * 0.2) {
          if (r.bottom < 0 && his) heard++;
          return;
        }
        const p = clamp((H * (tall ? 0.76 : 0.74) - r.top) / (r.height + H * 0.05));
        e.style.setProperty("--k", String(p * (Number(e.dataset.n) + 5)));
        if (p > 0 && p < 1) who = i;
        if (p >= 1 && his) heard++;
      });
      if (heard !== was) setCard((was = heard));
      const speaking = who >= 0 ? said[who].dataset.wordsOf : "";
      const begun = span(u, 0.06, 0.8), test = top(hard.current!), chat = top(yours.current!);
      const done = span(top(after.current!), 0.05, 0.5) * (1 - span(test, 0.3, 0.8)); // the call is over
      const mine = span(chat, 0.25, 0.8), sink = Math.max(done, span(chat, 0, 0.45));
      const m = mood.current, y = turn.current;

      m.ring = u < 0.5 ? (t % 2.7 < 0.42 || (t % 2.7 > 0.62 && t % 2.7 < 1.04) ? 1 : 0) * (1 - begun) : 0;
      m.talk = speaking === "aria" ? 1 : y.talk;
      m.listen = speaking === "you" ? 1 : y.listen;
      m.glad = Math.max(who === lines - 1 ? 0.8 : 0, done * 0.8, y.glad);
      // she looks at the reader's cursor, and at the words while they are spoken
      const gaze = tall ? 0 : speaking || mine > 0.5 ? -0.62 : -0.14;
      m.x = clamp(gaze + pointer.current.x * 0.42, -1, 1);
      m.y = clamp((tall ? (begun > 0.5 ? -0.5 : 0) : begun * -0.42) + pointer.current.y * 0.4, -1, 1);

      voice.level = near(speaking ? 1 : Math.max(y.talk, y.listen) * 0.36, voice.level, 5);
      voice.who = near(speaking ? (speaking === "you" ? 1 : 0) : y.listen > y.talk ? 1 : 0, voice.who, 6);
      voice.ring = near(1 - begun, voice.ring, 6);
      seen.lid = near(Math.max(0, header?.getBoundingClientRect().bottom ?? 0), seen.lid, 9);
      // the card: with the call, and again with each hard question
      seen.card = near(test > 0.1 ? (heard > asked + 1 ? 1 - mine : 0) : span(u, 0.7, 1.1) * (1 - done), seen.card, 9);

      // Where she and the line are: large on the line at first, then up and out of the way. The line sinks
      // when nobody is on it, and comes back as the top edge of the reader's own call (on a phone: under her chin).
      const first = tall ? (low + H) / 2 + H * 0.035 : H * 0.7;
      const base = mix(first, H * 0.86, begun) + sink * H * 0.32;
      const desk = yours.current!.querySelector("[role=log]")!.getBoundingClientRect().top;
      const chin = tall && mine > 0.5, lineY = chin ? H * 0.275 + seen.lid * 0.7 : tall ? base : Math.min(base, desk);
      const x = tall ? W / 2 : mix(start, seat, begun), s = mix(1, tall ? 0.62 : 0.64, begun);
      const ay = mix(first, (tall ? H * 0.155 : H * 0.265) + seen.lid * (tall ? 0.7 : 0.45), begun);
      aria.current!.style.transform = `translate3d(${x - size / 2}px,${ay - size / 2}px,0) scale(${s})`;
      cv.style.transform = `translate3d(0,${lineY - ch / 2}px,0)`;
      cv.style.opacity = String(chin ? span(mine, 0.5, 1) : tall ? 1 - sink : 1);
      foot.current!.style.opacity = String(begun * (1 - sink));
      roof.current!.style.opacity = String(tall ? begun : 0);
      roof.current!.style.transform = `translate3d(0,${seen.lid * 0.8}px,0)`;
      label.current!.style.opacity = String(1 - span(u, 0.1, 0.4));
      cards.current!.style.opacity = String(seen.card);
      cards.current!.style.transform = `translate3d(0,${(1 - seen.card) * 46}px,0)`;
      if (lineY < H + ch / 2) drawVoice(pen, cw, ch, t, voice, clear - span(u, 0.1, 0.7) * (clear + 140));
    };
    const frame = (now: number) => {
      if (!el.isConnected) return; // the reader has just left the page
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      place(dt);
      raf = requestAnimationFrame(frame);
    };
    measure();
    place(0);
    el.dataset.ready = "1";
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    const ro = new ResizeObserver(() => { if (el.isConnected) { measure(); place(0); } });
    ro.observe(cv);
    ro.observe(words.current!);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [pointer, lines, asked]);

  return (
    <section ref={section} data-hero data-ambient="0.3" aria-labelledby="product-title" className={styles.call}>
      <div className={styles.layer}>
        <div ref={front} className={styles.front}>
          <div ref={foot} className={styles.foot} aria-hidden />
          <div ref={roof} className={styles.roof} aria-hidden />
          <canvas ref={line} className={styles.voice} aria-hidden />
          <p ref={label} className={styles.calling}>Calling Rajesh Mehta, Mehta Motors</p>
          <div ref={cards} className={styles.cards}>
            {pictures.map((p, i) => <div key={p[0]} data-on={i === card || undefined} aria-hidden={i !== card}><Shot piece={p} single sizes="360px" /></div>)}
          </div>
          <div ref={aria} className={styles.aria}>
            <div ref={gate} className={styles.body} data-here={here || flat || undefined}>
              {flat ? <AriaFace className={styles.flat} /> : scene.mount ? <Guarded instead={<AriaFace className={styles.flat} />} onFail={ready}><AriaScene mood={mood} active={scene.active} low={scene.low} ready={ready} className={styles.canvas} /></Guarded> : null}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.hero}><div ref={words}>{children}</div></div>

      <div data-pin className={styles.column}>
        <ol className={styles.talk} aria-label="The call, word for word">
          {story.map((l, i) => (
            <Line key={i} who={l.who} name={l.who === "aria" ? "Aria" : "Rajesh"} text={l.text}>
              {i === 6 ? (
                <figure className={styles.paper}>
                  <figcaption>She found the price in the company’s own brochure, on page {brochure.page}.</figcaption>
                  <div>
                    <b>{brochure.title}</b>
                    {brochure.lines.map((t, n) => <span key={t} data-mark={n === 0 || undefined}>{t}</span>)}
                  </div>
                </figure>
              ) : null}
            </Line>
          ))}
        </ol>
        <div className={styles.last}><Shot piece={learned[4]} single sizes="86vw" /></div>
      </div>

      <div ref={after} id="send" className={styles.after}>
        <SplitHeading as="h2" className="t-display" text="And a person presses send." />
        <Reveal as="p" delay={0.12} className="t-lead">The meeting is in the book and the message is written. Nobody gets it before somebody at the company has read it.</Reveal>
        <div className={styles.pair}>
          <Reveal><Shot piece={written.message} single sizes="(min-width: 900px) 460px, 88vw" /></Reveal>
          <Reveal delay={0.1}><Shot piece={written.meeting} single sizes="(min-width: 900px) 400px, 80vw" /></Reveal>
        </div>
      </div>

      <div ref={hard} id="hard" className={styles.hard}>
        <div className={styles.say}>
          <SplitHeading as="h2" className="t-display" text="And when it gets difficult?" />
          <Reveal as="p" delay={0.12} className="t-lead">A company can ask her anything before she calls anyone. These are her own answers.</Reveal>
        </div>
        <ol className={styles.talk} aria-label="Three difficult questions">
          {questions.map((h) => (
            <li key={h.ask} className={styles.beat}>
              <ol>
                <Line who="you" name={h.from} text={h.ask} />
                <Line who="aria" name="Aria" text={h.answer}>
                  <p className={styles.why}>{h.why}</p>
                  <div className={styles.proof}><Shot piece={h.picture} single sizes="86vw" /></div>
                </Line>
              </ol>
            </li>
          ))}
        </ol>
      </div>

      <div ref={yours} id="talk" className={styles.yours}>
        <YourTurn act={act} />
      </div>
    </section>
  );
}
