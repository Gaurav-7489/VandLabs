"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MorphField, type Shape } from "@/components/visual/MorphField";
import { play } from "@/components/layout/Sound";
import { changeTheme } from "@/components/layout/ThemeToggle";
import { detectWebGL, useIsLight } from "@/lib/hooks";
import { WELCOME_ASSETS, WELCOME_TIMEOUT } from "@/lib/welcome";

/**
 * The welcome, once per visit. It shows what is really being fetched: one field of points draws each
 * scene of the opening as that scene's files arrive, then settles into the mark and offers two choices,
 * night or day and with or without music. Entering goes in through the mark. It never traps anyone:
 * Escape or a scroll enters at any time, and it enters by itself if left alone.
 */
const ACTS: { word: string; line: string; shape: Shape; needs: string[] }[] = [
  { word: "Studio", line: "Brands, websites and digital products", shape: "frames", needs: ["/images/tunnel/atlas.webp"] },
  { word: "Intelligence", line: "AI, data and automation", shape: "agents", needs: ["scenes"] },
  { word: "Newark", line: "The streets we work from", shape: "city", needs: ["map", "/map/newark-poster.webp"] },
  { word: "Earth", line: "And the places we work for", shape: "earth", needs: ["globe", ...WELCOME_ASSETS.filter((a) => /textures|day|handshake/.test(a))] },
];
const READY = ACTS.length;
/** the least time each scene is shown, however fast the connection */
const HOLD = 1050;
const LEAVE = 1150;
/** how long the choices wait for an answer before the site opens quietly */
const PATIENCE = 14000;

export function Welcome() {
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLParagraphElement>(null);
  const enter = useRef<() => void>(() => {});
  const light = useIsLight();
  // -1: not showing (the usual case, so the drawing costs nothing)
  const [act, setAct] = useState(-1);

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
    let shown = 0;
    let since = performance.now();
    let percent = 0;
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
     
    setAct(0);

    const release = () => {
      delete root.dataset.welcome;
      others.forEach((el) => { el.inert = false; });
      setAct(-1);
    };
    enter.current = () => {
      if (root.dataset.welcome === "leaving" || !root.dataset.welcome) return;
      cancelAnimationFrame(frame);
      window.clearTimeout(auto);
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

    const all = ACTS.flatMap((a) => a.needs);
    const tick = (now: number) => {
      const late = now - runtime.started > WELCOME_TIMEOUT;
      // the number is what has arrived, but it never runs ahead of the scene being shown
      const real = all.filter((k) => done[k]).length / all.length;
      const pace = Math.min(1, (shown + Math.min(1, (now - since) / HOLD)) / READY);
      percent += (Math.min(late ? 1 : real, pace) - percent) * 0.12;
      if (pace === 1 && (late || real === 1) && percent > 0.985) percent = 1;
      if (count.current) count.current.textContent = `${Math.round(percent * 100)}%`;
      bar.current?.style.setProperty("--welcome-progress", String(percent));
      bar.current?.setAttribute("aria-valuenow", String(Math.round(percent * 100)));
      if (now - since > HOLD && (late || ACTS[shown].needs.every((k) => done[k]))) {
        if (shown < READY - 1) {
          shown++;
          since = now;
          setAct(shown);
        } else if (percent === 1) {
          root.dataset.welcome = "ready";
          setAct(READY);
          wait();
          return;
        }
      }
      frame = requestAnimationFrame(tick);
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

  return (
    <div ref={overlay} className="vl-welcome" role="dialog" aria-modal="true" aria-label="Welcome to VandLabs" tabIndex={-1}>
      <div className="vl-welcome-field" aria-hidden>
        {act >= 0 ? <MorphField dense shape={ACTS[act]?.shape ?? "mark"} label="" /> : null}
      </div>
      <div className="vl-welcome-foot">
        <div className="vl-welcome-words" aria-live="polite">
          {[...ACTS, { word: "VandLabs", line: "Ready when you are." }].map((a, i) => (
            <div key={a.word} data-on={i === Math.max(0, act) ? "" : undefined} data-next={i > Math.max(0, act) ? "" : undefined}>
              <p className="vl-welcome-word">{a.word}</p>
              <p className="vl-welcome-line">{a.line}</p>
            </div>
          ))}
        </div>
        <p ref={count} className="vl-welcome-count" aria-hidden>0%</p>
        <div className="vl-welcome-choices">
          <div className="vl-welcome-theme" role="group" aria-label="Theme">
            <button type="button" aria-pressed={!light} onClick={theme(false)}>Night</button>
            <button type="button" aria-pressed={light} onClick={theme(true)}>Day</button>
          </div>
          <button type="button" className="vl-welcome-quiet" onClick={() => enter.current()}>Enter quietly</button>
          <button type="button" data-sound className="btn btn-primary vl-welcome-enter" onClick={() => { void play(); enter.current(); }}>Enter with music</button>
        </div>
      </div>
      <div ref={bar} className="vl-welcome-track" role="progressbar" aria-label="Loading VandLabs" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><span /></div>
    </div>
  );
}
