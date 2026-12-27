"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { clamp, fade, heights, mix, playScene, span } from "@/lib/scene";
import styles from "./ReadScene.module.css";

const SCREENS = 4.5;

/* The words that matter in the message, in the order in which they are found. They are the same ones in all three texts. */
const KEYS = ["kitchen door", "hinge", "Thursday", "two", "Mara", "8 Elm Row"];
const MESSAGE = "Hello, our {0} came off its {1} this morning. Could someone look at it this week? I am home {2} after {3} . {4} Lind, {5}";
const REPLY = "Hi {4} , thank you for telling us. Tom can come on {2} at half past {3} . He brings a new {1} for the {0} to {5} .";
const SORTED: [string, number[]][] = [["Who", [4]], ["What", [0, 1]], ["When", [2, 3]], ["Where", [5]]];
const STEPS = [
  { word: "It reads.", line: "Every message, the moment it arrives. Also at night." },
  { word: "It sorts.", line: "Who, what, when and where, ready for your calendar and your customer list." },
  { word: "It writes.", line: "A reply in your tone, with the facts where they belong." },
];
const INBOX = [
  ["Jon Avery", "The address on the invoice is wrong", "7:48"], ["Ines Roth", "Do you also fix window handles?", "8:05"], ["Mara Lind", "Our kitchen door came off its hinge", "8:12"],
  ["Dana Whitlow", "What would a bookshelf in oak cost?", "8:31"], ["Paul Okafor", "The drawer sticks again", "8:40"], ["Lea Marsh", "Can we move Tuesday to the week after?", "8:52"], ["Tim Boyd", "Is the workshop open on Saturday?", "9:03"],
];
const OPENED = 2;

type Word = { text: string; key?: number; end?: string };
const parse = (s: string): Word[] => {
  const out: Word[] = [];
  for (const t of s.split(" ")) {
    const k = t.match(/^\{(\d)\}$/);
    if (/^[.,]$/.test(t)) out[out.length - 1].end = t;
    else out.push(k ? { text: KEYS[Number(k[1])], key: Number(k[1]) } : { text: t });
  }
  return out;
};
const plain = (s: string) => parse(s).map((w) => w.text + (w.end ?? "")).join(" ");
const Words = ({ of, name }: { of: string; name: string }) => (
  <>{parse(of).map((w, i) => (
    <Fragment key={i}><span><span {...{ [`data-${name}`]: w.key ?? "" }}>{w.text}</span>{w.end && <span data-end={name}>{w.end}</span>}</span>{" "}</Fragment>
  ))}</>
);

/** A message is read word by word, sorted, and answered. Then the reply stops at a line that only a person can open. */
export function ReadScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);
  const go = useRef(false);

  useEffect(() => {
    const el = track.current, view = stage.current;
    if (!el || !view || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = (q: string) => Array.from(view.querySelectorAll<HTMLElement>(q));
    const [intro] = all("[data-intro]"), [box] = all("[data-inbox]"), strips = all("[data-strip]"), [panel] = all("[data-panel]"), [mail] = all("[data-mail]"), [eye] = all("[data-eye]");
    const read = all("[data-a]"), ends = all("[data-end=a]"), reply = all("[data-b], [data-end=b]"), rows = all("[data-row]"), sorted = all("[data-s]"), steps = all("[data-step]"), [stopped] = all("[data-stopped]"), [away] = all("[data-away]");
    const line = view.querySelector<SVGPathElement>("[data-line]")!;
    const keys = KEYS.map((_, i) => read.find((n) => n.dataset.a === String(i))!);
    const others = [...read.filter((n) => n.dataset.a === ""), ...ends];
    /** Where a word stands in the view, and how large it is set. */
    const spot = (n: HTMLElement) => {
      let x = 0, y = 0;
      for (let p: HTMLElement | null = n; p && p !== view; p = p.offsetParent as HTMLElement | null) { x += p.offsetLeft; y += p.offsetTop; }
      return { x, y, w: n.offsetWidth, h: n.offsetHeight, f: parseFloat(getComputedStyle(n).fontSize) };
    };
    type Spot = ReturnType<typeof spot>;
    let w = 1, h = 1, wide = true, a: Spot[] = [], s: Spot[] = [], b: Spot[] = [], word: Spot[] = [], tall = 1, pitch = 1, places: number[] = [], first = { x: 0, y: 0, w: 1, h: 1 }, wall = 0, drift = 0, flown = 0, shake = 0;
    const stop = playScene({
      track: el,
      view,
      measure: (width, height) => {
        w = width;
        h = height;
        wide = w > h;
        const at = heights(view);
        box.style.setProperty("--from", `${at.crumbs}px`);
        box.style.setProperty("--to", `${at.title}px`);
        word = read.map(spot);
        a = keys.map(spot);
        s = KEYS.map((_, i) => spot(sorted.find((n) => n.dataset.s === String(i))!));
        b = KEYS.map((_, i) => spot(reply.find((n) => n.dataset.b === String(i))!));
        places = reply.map((n) => spot(n).x);
        const f = spot(strips[OPENED]);
        tall = f.h;
        pitch = f.h + (wide ? 14 : 10);
        first = { x: f.x, y: spot(box).y, w: f.w, h: f.h };
        wall = h * (wide ? 0.665 : 0.6);
      },
      draw: (at, dt) => {
        const u = at * SCREENS;
        const out = span(u, 0.1, 0.4);
        fade(intro, 1 - out);
        intro.style.transform = `translateY(${(-out * h * 0.08).toFixed(1)}px)`;

        // the inbox runs on by itself, until one message is opened
        const open = span(u, 0.2, 0.62), total = pitch * strips.length;
        drift += dt * 17 * (1 - span(u, 0.02, 0.2));
        let sy = 0;
        strips.forEach((n, i) => {
          const y = ((((i * pitch - drift) % total) + total) % total) - pitch;
          const mine = i === OPENED;
          if (mine) sy = first.y + y;
          n.style.transform = mine ? `translateY(${y.toFixed(1)}px)` : `translate(${(open * w * 0.16).toFixed(1)}px,${y.toFixed(1)}px)`;
          n.style.opacity = (mine ? 1 - span(open, 0.2, 0.55) : 1 - span(open, 0, 0.6)).toFixed(3);
        });
        const inset = [mix(sy, 0, open), mix(w - first.x - first.w, 0, open), mix(h - sy - tall, 0, open), mix(first.x, 0, open)];
        panel.style.clipPath = `inset(${inset.map((v) => `${v.toFixed(1)}px`).join(" ")} round ${mix(16, 0, open).toFixed(1)}px)`;
        panel.style.opacity = (span(open, 0.02, 0.2) * (1 - span(u, 0.58, 0.95))).toFixed(3);
        const come = span(open, 0.25, 1);
        mail.style.opacity = come.toFixed(3);
        mail.style.transform = come < 1 ? `translate(${((1 - come) * first.x * 0.9).toFixed(1)}px,${((1 - come) * sy * 0.6).toFixed(1)}px) scale(${mix(0.34, 1, come).toFixed(4)})` : "none";

        // reading
        const n = read.length, r = clamp((u - 0.7) / 0.98) * n;
        const sort = span(u, 1.8, 2.1), write = u - 2.66;
        others.forEach((m, i) => {
          const at0 = read.indexOf(m), order = at0 < 0 ? n - 2 : at0;
          const seen = clamp(r - order), fall = span(u, 1.78 + (i % 7) * 0.025, 2 + (i % 7) * 0.025);
          m.style.opacity = (mix(0.16, 1, seen) * (1 - fall)).toFixed(3);
          m.style.transform = fall > 0 ? `translateY(${(fall * h * 0.05).toFixed(1)}px)` : "";
        });
        const c = Math.min(n - 1, Math.floor(r)), d = Math.min(n - 1, c + 1), g = span(r - c, 0.25, 1), p = word[c], q = word[d];
        const same = Math.abs(p.y - q.y) < 4;
        eye.style.transform = `translate(${(same ? mix(p.x, q.x, g) : g < 0.5 ? p.x : q.x).toFixed(1)}px,${((same || g < 0.5 ? p.y : q.y) + p.h * 0.99).toFixed(1)}px) scaleX(${(same ? mix(p.w, q.w, g) : g < 0.5 ? p.w * (1 - g * 2) : q.w * (g * 2 - 1)).toFixed(1)})`;
        eye.style.opacity = (span(u, 0.62, 0.7) * (1 - span(u, 1.66, 1.76))).toFixed(3);

        // the same few words go from the message to the list, and from the list to the reply
        const press = span(u, 3.5, 3.78);
        if (go.current) flown = Math.min(2.4, flown + dt);
        else flown = Math.max(0, flown - dt * 3);
        shake = Math.sin(Math.min(1, press) * Math.PI) * 0.5 + press * 0.5;
        const push = press * h * (wide ? 0.035 : 0.03);
        const leave = (x: number) => { const t = clamp(flown / 0.7 - (1 - x / w) * 0.7); return t * t * t; }; // the last word of a line goes first
        keys.forEach((m, i) => {
          const at0 = read.indexOf(m), hot = clamp((r - at0) * 1.2);
          const t1 = span(u, 1.82 + i * 0.03, 2.14 + i * 0.03), t2 = span(u, 2.62 + i * 0.03, 2.94 + i * 0.03);
          const bow = Math.sin(t1 * Math.PI) * h * 0.04 + Math.sin(t2 * Math.PI) * h * 0.04 * (i % 2 ? 1 : -1);
          const x = mix(mix(a[i].x, s[i].x, t1), b[i].x, t2), y = mix(mix(a[i].y, s[i].y, t1), b[i].y, t2) + bow + push, f = mix(mix(a[i].f, s[i].f, t1), b[i].f, t2);
          m.style.transform = `translate(${(x - a[i].x + leave(b[i].x) * w * 1.2).toFixed(1)}px,${(y - a[i].y).toFixed(1)}px) scale(${(f / a[i].f).toFixed(4)})`;
          m.style.opacity = mix(0.16, 1, hot).toFixed(3);
          m.style.setProperty("--hot", hot.toFixed(3));
        });
        rows.forEach((m, i) => { m.style.opacity = (span(u, 1.96 + i * 0.05, 2.2 + i * 0.05) * (1 - span(u, 2.58, 2.76))).toFixed(3); m.style.setProperty("--draw", (sort * span(u, 1.94 + i * 0.05, 2.3 + i * 0.05)).toFixed(3)); });
        reply.forEach((m, i) => {
          if (m.dataset.b) return; // the red words are already on their way
          const t = clamp((write - 0.2 - (i / reply.length) * 0.5) / 0.05);
          m.style.opacity = t.toFixed(3);
          m.style.transform = `translate(${(leave(places[i]) * w * 1.2).toFixed(1)}px,${((1 - t) * 14 + push).toFixed(1)}px)`;
        });

        // the line gives a little, and holds
        const drawn = span(u, 3.38, 3.66), opened = span(flown, 0, 0.35), dip = shake * h * 0.035 * (1 - opened);
        line.setAttribute("d", `M0 ${wall.toFixed(1)}Q${(w * (wide ? 0.36 : 0.5)).toFixed(1)} ${(wall + dip * 2).toFixed(1)} ${w} ${wall.toFixed(1)}`);
        line.style.strokeDashoffset = (1 - drawn * (1 - opened)).toFixed(4);
        const times = [[0.62, 1.72], [1.9, 2.54], [2.7, 3.36]];
        steps.forEach((m, i) => {
          const up = span(u, times[i][0], times[i][0] + 0.16), gone = span(u, times[i][1], times[i][1] + 0.12);
          fade(m, up * (1 - gone));
          m.style.transform = `translateY(${((1 - up) * 30 - gone * 22).toFixed(1)}px)`;
        });
        const end = span(u, 3.56, 3.8);
        fade(stopped, end);
        stopped.style.transform = `translateY(${((1 - end) * 30).toFixed(1)}px)`;
        fade(away, span(flown, 0.9, 1.4));
      },
      top: 0.22,
      watch: [mail],
    });
    return stop;
  }, []);

  const press = (v: boolean) => {
    go.current = v;
    setSent(v);
  };

  return (
    <section ref={track} data-hero data-calm data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div data-inbox className={styles.inbox} aria-hidden>
          {INBOX.map(([n, t, c]) => (
            <div key={n} data-strip className={styles.strip}><u>{n.charAt(0)}</u><p><b>{n}</b><span>{t}</span></p><time>{c}</time></div>
          ))}
        </div>
        <div data-panel className={styles.panel} aria-hidden />
        <div data-intro className={styles.intro}>{children}</div>
        <p className={`sr-only ${styles.told}`}>A message arrives: {plain(MESSAGE)}. The drafted reply: {plain(REPLY)}</p>
        <div className={styles.texts} aria-hidden>
          <dl className={styles.sorted}>
            {SORTED.map(([label, k]) => (
              <div key={label} data-row><dt>{label}</dt><dd>{k.map((i) => <span key={i} data-s={i}>{KEYS[i]}</span>)}</dd></div>
            ))}
          </dl>
          <p className={styles.reply}><Words of={REPLY} name="b" /></p>
          <p data-mail className={styles.mail}><Words of={MESSAGE} name="a" /></p>
          <i data-eye className={styles.eye} />
          <svg className={styles.line}><path data-line pathLength={1} strokeDasharray={1} /></svg>
        </div>
        <ol className={styles.steps}>
          {STEPS.map((t) => (
            <li key={t.word} data-step><h2 className="t-section">{t.word}</h2><p className="t-lead">{t.line}</p></li>
          ))}
        </ol>
        <div data-stopped data-seen={3.95 / SCREENS} className={styles.stopped}>
          <h2 className="t-section">{sent ? "Off it goes." : "Then it stops."}</h2>
          <div>
            <p aria-live="polite" className="t-lead">{sent ? "Because you said so." : "The reply is ready, and it waits for a person. Today that is you."}</p>
            <button type="button" className="btn btn-primary" onClick={() => press(!sent)}>{sent ? "Bring it back" : "Send it"}</button>
          </div>
        </div>
        <p data-away className={`t-display ${styles.away}`} aria-hidden>Sent.</p>
      </div>
    </section>
  );
}
