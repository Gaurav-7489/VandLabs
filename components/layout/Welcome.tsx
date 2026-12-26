"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { changeTheme } from "@/components/layout/ThemeToggle";
import { detectWebGL, useIsLight } from "@/lib/hooks";
import { WELCOME_ASSETS, WELCOME_TIMEOUT } from "@/lib/welcome";

/**
 * The welcome, once per visit. The name fills the screen as eight dark windows, and each window opens
 * onto a real part of the site the moment that part has arrived: the work, the streets of Newark, the
 * Earth, a day in one street. There is no counter; the word is the progress. Once every window is open
 * the visitor chooses night or day. It never traps anyone: Escape or a scroll
 * enters, and it enters by itself if left alone. Styles: .vl-welcome in globals.css.
 */
const LETTERS: { letter: string; line: string; image: string; needs: string[] }[] = [
  { letter: "V", line: "Hanging the work", image: "/images/tunnel/atlas.webp", needs: ["/images/tunnel/atlas.webp"] },
  { letter: "a", line: "Lighting the streets of Newark", image: "/images/day/dusk.webp", needs: ["map", "/map/newark-poster.webp", "/images/day/dusk.webp"] },
  { letter: "n", line: "Waiting for first light", image: "/images/day/dawn.webp", needs: ["/images/day/dawn.webp"] },
  { letter: "d", line: "Setting the Earth turning", image: "/textures/earth-day.webp", needs: ["globe", ...WELCOME_ASSETS.filter((a) => a.includes("/textures/"))] },
  { letter: "L", line: "Opening the doors", image: "/images/day/noon.webp", needs: ["/images/day/morning.webp", "/images/day/noon.webp"] },
  { letter: "a", line: "Shaking hands", image: "/images/handshake.webp", needs: ["scenes", "/images/handshake.webp"] },
  { letter: "b", line: "Pouring the water", image: "/images/statement/mark.webp", needs: ["/images/statement/mark.webp"] },
  { letter: "s", line: "Turning on the night", image: "/images/day/night.webp", needs: ["/images/day/night.webp"] },
];
const TOTAL = LETTERS.length;
const READY = "Ready when you are.";
/** the least time between two windows opening, however fast the connection */
const GAP = 330;
/** and the time the last one is given before the choices arrive */
const REST = 650;
const LEAVE = 1350;
/** the letters' own travel into the wordmark, inside that */
const TRAVEL = 1000;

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
  overlay.querySelectorAll<HTMLElement>(".vl-letter").forEach((el, i) => {
    const text = el.firstChild;
    if (!text || i >= (target.textContent ?? "").length) return;
    const from = boxOf(text, 0);
    const to = boxOf(target, i);
    const own = el.getBoundingClientRect();
    const k = to.height / from.height;
    // the letter turns about its own corner, so its text's offset inside the box scales with it
    const x = to.left - own.left - (from.left - own.left) * k;
    const y = to.top - own.top - (from.top - own.top) * k;
    const lift = from.height * 0.13;
    el.getAnimations().forEach((a) => a.finish());
    el.animate(
      [
        { transform: "none", easing: "cubic-bezier(0.45, 0, 0.55, 1)" },
        { transform: `translate(${x * 0.5}px, ${y * 0.5 - lift}px) scale(${1 + (k - 1) * 0.5})`, offset: 0.45, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { transform: `translate(${x}px, ${y}px) scale(${k})` },
      ],
      { duration: TRAVEL - 280, delay: i * 40, fill: "forwards" },
    );
  });
}
/** how long the choices wait for an answer before the site opens quietly */
const PATIENCE = 14000;

export function Welcome() {
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const enter = useRef<() => void>(() => {});
  const light = useIsLight();
  // which windows are open, in the order they opened; null while the welcome is not showing
  const [open, setOpen] = useState<number[] | null>(null);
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
    let since = performance.now();
    const opened: number[] = [];
    const { done } = runtime;
    const mark = (k: string) => () => { done[k] = true; };
    // the scenes themselves: map data, the 3D code, and the first frame of the globe
    fetch("/map/newark.json").then((r) => r.arrayBuffer()).then(mark("map"), mark("map"));
    Promise.all([import("@/components/three/HandsScene"), import("@/components/three/HeroScene")]).then(mark("scenes"), mark("scenes"));
    const onGlobe = mark("globe");
    if (!detectWebGL() || root.dataset.globeReady === "true") onGlobe();
    window.addEventListener("vl:globe-ready", onGlobe);

    const others = Array.from(node.parentElement?.children ?? []).filter((el): el is HTMLElement => el instanceof HTMLElement && el !== node && !el.inert);
    others.forEach((el) => { el.inert = true; });
    node.focus({ preventScroll: true });
    setOpen([]);
    setReady(false);

    const release = () => {
      // the page's wordmark is put in place first; only then does this one go
      window.dispatchEvent(new Event("vl:landed"));
      requestAnimationFrame(() => requestAnimationFrame(clear));
    };
    const clear = () => {
      delete root.dataset.welcome;
      others.forEach((el) => { el.inert = false; });
      setOpen(null);
    };
    enter.current = () => {
      if (root.dataset.welcome === "leaving" || !root.dataset.welcome) return;
      cancelAnimationFrame(frame);
      window.clearTimeout(auto);
      travel(node);
      root.dataset.welcome = "leaving";
      hide = window.setTimeout(release, LEAVE);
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
      if (opened.length === TOTAL) {
        if (now - since < REST) return;
        cancelAnimationFrame(frame);
        root.dataset.welcome = "ready";
        setReady(true);
        wait();
        return;
      }
      if (now - since < GAP) return;
      // whichever part has arrived opens next, so the order is the real order of arrival
      const next = LETTERS.findIndex((l, i) => !opened.includes(i) && (late || l.needs.every((k) => done[k])));
      if (next < 0) return;
      since = now;
      opened.push(next);
      setOpen([...opened]);
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hide);
      window.clearTimeout(auto);
      window.removeEventListener("vl:globe-ready", onGlobe);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("pointermove", onMove);
      others.forEach((el) => { el.inert = false; });
      // React Strict Mode re-runs effects on mount: leave the bootstrap state intact.
      if (root.dataset.welcome !== "loading") delete root.dataset.welcome;
    };
  }, [pathname]);

  const theme = (day: boolean) => (e: React.MouseEvent) => changeTheme(day, { x: e.clientX || window.innerWidth / 2, y: e.clientY || window.innerHeight / 2 });

  const last = open?.length ? LETTERS[open[open.length - 1]].line : "Opening the studio";

  return (
    <div ref={overlay} className="vl-welcome" role="dialog" aria-modal="true" aria-label="Welcome to VandLabs" tabIndex={-1}>
      <div className="vl-word" aria-hidden>
        {LETTERS.map((l, i) => (
          <Fragment key={i}>
          {i === 4 ? <br /> : null}
          <span className="vl-letter" data-lit={open?.includes(i) ? "" : undefined} style={{ ["--i" as string]: i }}>
            {l.letter}
            {/* the picture is only asked for once it is known to be here */}
            <span className="vl-window" style={open?.includes(i) ? { backgroundImage: `url(${l.image})` } : undefined}>{l.letter}</span>
            <span className="vl-solid">{l.letter}</span>
          </span>
          </Fragment>
        ))}
      </div>
      <div className="vl-welcome-foot">
        <p key={ready ? READY : last} className="vl-welcome-line" aria-live="polite">{ready ? READY : last}</p>
        <div className="vl-welcome-choices">
          <div className="vl-welcome-theme" role="group" aria-label="Theme">
            <button type="button" aria-pressed={!light} onClick={theme(false)}>Night</button>
            <button type="button" aria-pressed={light} onClick={theme(true)}>Day</button>
          </div>
          <button type="button" className="btn btn-primary vl-welcome-enter" onClick={() => enter.current()}>Enter</button>
        </div>
      </div>
      <div className="sr-only" role="progressbar" aria-label="Loading VandLabs" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={open?.length ?? 0} />
    </div>
  );
}
