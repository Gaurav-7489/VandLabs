"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { detectWebGL } from "@/lib/hooks";
import { WELCOME_ASSETS, WELCOME_TIMEOUT } from "@/lib/welcome";

/**
 * The welcome, once per visit. The name fills the screen as eight dark windows, which open one after the other,
 * left to right, each onto a real part of the site as soon as its picture is here. Then, while nothing moves, the
 * 3D scenes set themselves up behind it (useAfterWelcome): that holds up a whole browser for a moment, and must
 * never do so in the middle of a movement. For the same reason everything here moves by transform and opacity only.
 * It never traps anyone: Escape or a scroll enters, and it enters by itself if left alone.
 * Styles: .vl-welcome in globals.css.
 */
const LETTERS: { letter: string; line: string; image: string }[] = [
  { letter: "V", line: "Setting up the studio", image: "/images/front/studio.webp" },
  { letter: "a", line: "Lighting the streets of Newark", image: "/images/day/dusk.webp" },
  { letter: "n", line: "Waiting for first light", image: "/images/day/dawn.webp" },
  { letter: "d", line: "Setting the Earth turning", image: "/images/globe.webp" },
  { letter: "L", line: "Opening the doors", image: "/images/day/noon.webp" },
  { letter: "a", line: "Shaking hands", image: "/images/handshake.webp" },
  { letter: "b", line: "Pouring the water", image: "/images/statement/mark.webp" },
  { letter: "s", line: "Turning on the night", image: "/images/day/night.webp" },
];
const TOTAL = LETTERS.length;
/** what has to be here, besides the windows, before the visitor can enter */
const REST_OF_IT = ["map", "scenes", "globe", "front", ...WELCOME_ASSETS];
const ALMOST = "Almost there";
const READY = "Ready when you are.";
/** the time between two windows opening, when their pictures are here */
const GAP = 260;
/** how long one window takes to open: vl-lift in globals.css */
const OPENS = 900;
/** the visitor is let in after this long even if the way in has not reported its end */
const LEAVE_MAX = 3200;
/** the letters' own travel into the wordmark */
const TRAVEL = 950;

const boxOf = (node: Node, at: number) => {
  const r = document.createRange();
  r.setStart(node, at);
  r.setEnd(node, at + 1);
  return r.getBoundingClientRect();
};

/** Sends each letter from where it stands to its own place in the page's wordmark, measured, so the two
    are the same word: nothing is swapped for anything. */
function travel(overlay: HTMLElement) {
  const target = document.querySelector("[data-wordmark-text]")?.firstChild;
  if (!target) return;
  const letters = Array.from(overlay.querySelectorAll<HTMLElement>(".vl-letter"));
  // on a phone the name stands in two lines
  const stacked = letters[letters.length - 1].offsetTop > letters[0].offsetTop + 8;
  letters.forEach((el, i) => {
    const text = el.firstChild;
    if (!text || i >= (target.textContent ?? "").length) return;
    const from = boxOf(text, 0);
    const to = boxOf(target, i);
    const own = el.getBoundingClientRect();
    const k = to.height / from.height;
    // the letter turns about its own corner, so its text's offset inside the box scales with it
    const x = to.left - own.left - (from.left - own.left) * k;
    const y = to.top - own.top - (from.top - own.top) * k;
    el.getAnimations().forEach((a) => a.finish());
    const end = `translate(${x}px, ${y}px) scale(${k})`;
    if (!stacked) {
      el.animate([{ transform: "none" }, { transform: end }], { duration: TRAVEL, delay: i * 35, easing: "cubic-bezier(0.65, 0, 0.2, 1)", fill: "both" });
      return;
    }
    // two lines become one: each first shrinks to its half within its own height, then they meet, so that no
    // letter ever crosses another
    const level = from.top + from.height / 2 - to.height / 2 - own.top - (from.top - own.top) * k;
    el.animate(
      [
        { transform: "none", easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
        { transform: `translate(${x}px, ${level}px) scale(${k})`, offset: 0.55, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
        { transform: end },
      ],
      { duration: TRAVEL + 250, fill: "both" },
    );
  });
}
/** how long the choices wait for an answer before the site opens quietly */
const PATIENCE = 14000;

export function Welcome() {
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const enter = useRef<() => void>(() => {});
  // how many windows are open, and whether they all are and at rest
  const [open, setOpen] = useState(0);
  const [lit, setLit] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (pathname !== "/") {
      delete root.dataset.welcome;
      return;
    }
    window.__vlStartWelcome?.();
    const runtime = window.__vlWelcome;
    const node = overlay.current;
    if (!runtime || !node || root.dataset.welcome !== "loading") return;
    window.clearTimeout(runtime.timer);

    let frame = 0;
    let hide = 0;
    let auto = 0;
    let gone = false;
    let since = 0;
    let opened = 0;
    let isLit = false;
    const { done } = runtime;
    const mark = (k: string) => () => { done[k] = true; };
    // the scenes themselves: map data, the 3D code, and the first frames of the opening and the globe, which are
    // only drawn once the windows are open; their code is already fetched now
    void import("@/components/three/GlobeScene").catch(() => {});
    void import("@/components/home/front/FrontScene").catch(() => {});
    fetch("/map/newark.json").then((r) => r.arrayBuffer()).then(mark("map"), mark("map"));
    import("@/components/three/HandsScene").then(mark("scenes"), mark("scenes"));
    const onGlobe = mark("globe"), onFront = mark("front"), drawn = detectWebGL();
    if (!drawn || root.dataset.globeReady === "true") onGlobe();
    if (!drawn || root.dataset.frontReady === "true") onFront();
    window.addEventListener("vl:globe-ready", onGlobe);
    window.addEventListener("vl:front-ready", onFront);

    const others = Array.from(node.parentElement?.children ?? []).filter((el): el is HTMLElement => el instanceof HTMLElement && el !== node && !el.inert);
    others.forEach((el) => { el.inert = true; });
    node.focus({ preventScroll: true });
    setOpen(0);
    setLit(false);
    setReady(false);

    const release = () => {
      // the page's wordmark is put in place first; only then does this one go
      window.dispatchEvent(new Event("vl:landed"));
      requestAnimationFrame(() => requestAnimationFrame(clear));
    };
    const clear = () => {
      delete root.dataset.welcome;
      others.forEach((el) => { el.inert = false; });
      setOpen(0);
    };
    enter.current = () => {
      if (root.dataset.welcome === "leaving" || !root.dataset.welcome) return;
      cancelAnimationFrame(frame);
      window.clearTimeout(auto);
      travel(node);
      root.dataset.welcome = "leaving";
      // it goes when its movements have ended, not when they should have: on a busy computer they start late
      const moving = node.getAnimations({ subtree: true }).filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)));
      let left = false;
      const once = () => {
        if (left || gone) return;
        left = true;
        window.clearTimeout(hide);
        release();
      };
      void Promise.allSettled(moving.map((a) => a.finished)).then(once);
      hide = window.setTimeout(once, LEAVE_MAX);
    };
    const wait = () => {
      window.clearTimeout(auto);
      auto = window.setTimeout(() => enter.current(), PATIENCE);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") enter.current(); };
    const onScroll = () => { if (root.dataset.welcome === "ready") enter.current(); };
    const onMove = () => { if (root.dataset.welcome === "ready") wait(); };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const late = now - runtime.started > WELCOME_TIMEOUT;
      if (opened === TOTAL) {
        if (now - since < OPENS) return;
        if (!isLit) {
          isLit = true;
          setLit(true);
          root.dataset.welcomeLit = "";
          return;
        }
        if (!late && !REST_OF_IT.every((k) => done[k])) return;
        cancelAnimationFrame(frame);
        root.dataset.welcome = "ready";
        setReady(true);
        wait();
        return;
      }
      if (now - since < GAP || !(late || done[LETTERS[opened].image])) return;
      since = now;
      setOpen(++opened);
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(hide);
      window.clearTimeout(auto);
      window.removeEventListener("vl:globe-ready", onGlobe);
      window.removeEventListener("vl:front-ready", onFront);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("pointermove", onMove);
      others.forEach((el) => { el.inert = false; });
      // React Strict Mode re-runs effects on mount: leave the bootstrap state intact.
      if (root.dataset.welcome !== "loading") delete root.dataset.welcome;
    };
  }, [pathname]);

  const line = ready ? READY : lit ? ALMOST : LETTERS[Math.max(0, open - 1)].line;

  return (
    <div ref={overlay} className="vl-welcome" role="dialog" aria-modal="true" aria-label="Welcome to VandLabs" tabIndex={-1}>
      <div className="vl-ground" aria-hidden />
      <div className="vl-word" aria-hidden>
        {LETTERS.map((l, i) => (
          <Fragment key={i}>
          {i === 4 ? <br /> : null}
          <span className="vl-letter" data-lit={i < open ? "" : undefined} style={{ ["--i" as string]: i }}>
            {l.letter}
            {/* the picture is only asked for once it is known to be here */}
            <span className="vl-blind vl-picture"><span className="vl-window" style={i < open ? { backgroundImage: `url(${l.image})` } : undefined}>{l.letter}</span></span>
            <span className="vl-blind vl-fill"><span className="vl-solid">{l.letter}</span></span>
          </span>
          </Fragment>
        ))}
      </div>
      <div className="vl-welcome-foot">
        <p key={line} className="vl-welcome-line" aria-live="polite">{line}</p>
        <div className="vl-welcome-choices">
          <button type="button" className="btn btn-primary vl-welcome-enter" onClick={() => enter.current()}>Enter</button>
        </div>
      </div>
      <div className="sr-only" role="progressbar" aria-label="Loading VandLabs" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={open} />
    </div>
  );
}
