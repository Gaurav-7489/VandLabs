"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { MARK_POLYS, rng, sampleMark } from "@/lib/mark";
import { detectWebGL } from "@/lib/hooks";
import { WELCOME_TIMEOUT } from "@/lib/welcome";

const random = rng(112);
const points = sampleMark(170, 87).map(([x, y], i) => ({
  x, y,
  dx: (random() - 0.5) * 1150,
  dy: (random() - 0.5) * 850,
  delay: random() * 0.35,
  radius: 1.5 + random() * 3,
  red: i % 11 === 0,
}));
const paths = MARK_POLYS.map(polygon => polygon.map(([x, y]) => `${x},${y}`).join(" "));

/** A short first-visit animation; the globe can mount and fetch assets behind it. */
export function Welcome() {
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname !== "/") {
      delete document.documentElement.dataset.welcome;
      return;
    }
    window.__vlStartWelcome?.();
    const runtime = window.__vlWelcome;
    const root = document.documentElement;
    const node = overlay.current;
    if (!runtime || !node || root.dataset.welcome !== "loading") return;

    let cancelled = false;
    let frame = 0;
    let hideTimer = 0;
    let deadline = 0;
    let assetsReady = false;
    const needsGlobe = detectWebGL();
    let globeReady = !needsGlobe || root.dataset.globeReady === "true";
    const minDuration = 1850;
    const onGlobeReady = () => { globeReady = true; };
    window.addEventListener("vl:globe-ready", onGlobeReady);
    runtime.assets.then(() => { assetsReady = true; });
    const siblings = Array.from(node.parentElement?.children ?? []).filter((el): el is HTMLElement => el instanceof HTMLElement && el !== node && !el.inert);
    siblings.forEach(el => { el.inert = true; });
    node.focus({ preventScroll: true });

    const release = () => {
      delete root.dataset.welcome;
      siblings.forEach(el => { el.inert = false; });
      node.blur();
    };
    const finish = () => {
      if (cancelled) return;
      if (root.dataset.welcome !== "loading") {
        if (root.dataset.welcome !== "leaving") release();
        return;
      }
      cancelAnimationFrame(frame);
      window.clearTimeout(runtime.timer);
      window.clearTimeout(deadline);
      if (progress.current) progress.current.style.setProperty("--welcome-progress", "1");
      root.dataset.welcome = "leaving";
      hideTimer = window.setTimeout(release, 550);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") finish(); };
    window.addEventListener("keydown", onKey);
    const tick = () => {
      if (root.dataset.welcome !== "loading") {
        if (root.dataset.welcome !== "leaving") release();
        return;
      }
      const elapsed = performance.now() - runtime.started;
      const fraction = (runtime.loaded + (globeReady ? 1 : 0)) / (runtime.total + 1);
      if (progress.current) {
        progress.current.style.setProperty("--welcome-progress", String(Math.min(0.98, fraction * Math.min(1, elapsed / minDuration))));
        progress.current.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
      }
      if ((elapsed >= minDuration && assetsReady && globeReady) || elapsed >= WELCOME_TIMEOUT) finish();
      else frame = requestAnimationFrame(tick);
    };
    deadline = window.setTimeout(finish, Math.max(0, WELCOME_TIMEOUT - (performance.now() - runtime.started)));
    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      clearTimeout(hideTimer);
      clearTimeout(deadline);
      window.removeEventListener("vl:globe-ready", onGlobeReady);
      window.removeEventListener("keydown", onKey);
      siblings.forEach(el => { el.inert = false; });
      // React Strict Mode re-runs effects on mount: leave the bootstrap state intact.
      if (root.dataset.welcome === "leaving") delete root.dataset.welcome;
    };
  }, [pathname]);

  return (
    <div ref={overlay} className="vl-welcome" role="dialog" aria-modal="true" aria-label="VandLabs welcome" tabIndex={-1}>
      <div className="vl-welcome-center">
        <svg className="vl-welcome-art" viewBox="120 110 1020 850" aria-hidden="true">
          <defs>
            <linearGradient id="vl-welcome-metal" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
              <stop offset="0" stopColor="#fcfcff" />
              <stop offset=".35" stopColor="#b8bbc1" />
              <stop offset=".52" stopColor="#f3f4f6" />
              <stop offset=".75" stopColor="#858990" />
              <stop offset="1" stopColor="#d2d4d9" />
            </linearGradient>
            <linearGradient id="vl-welcome-shine">
              <stop stopColor="#fff" stopOpacity="0" />
              <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="vl-welcome-clip">{paths.map(path => <polygon key={path} points={path} />)}</clipPath>
          </defs>
          <ellipse className="vl-welcome-orbit" cx="630" cy="552" rx="430" ry="220" fill="none" stroke="#d6d7dc" strokeWidth="1.25" pathLength="1" transform="rotate(-26 630 552)" />
          <g className="vl-welcome-particles">
            {points.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.radius} fill={p.red ? "#ff3838" : "#e4e6e9"} style={{ "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--delay": `${p.delay}s` } as CSSProperties} />)}
          </g>
          <g className="vl-welcome-mark">
            {paths.map(path => <polygon key={path} points={path} fill="url(#vl-welcome-metal)" stroke="#fff" strokeWidth="1" strokeOpacity=".25" />)}
            <g clipPath="url(#vl-welcome-clip)">
              <rect className="vl-welcome-glint" x="80" y="250" width="180" height="600" fill="url(#vl-welcome-shine)" />
            </g>
          </g>
        </svg>
        <div className="vl-welcome-wordmark">VANDLABS</div>
        <div ref={progress} className="vl-welcome-track" role="progressbar" aria-label="Loading VandLabs" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><span /></div>
      </div>
    </div>
  );
}
