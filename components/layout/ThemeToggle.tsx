"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const KEY = "vl-theme";
const NIGHT = "#0b0c0f";
const DAY = "#f6f7f9";

/**
 * Runs in <head> before first paint so a saved day theme never flashes. The site is designed
 * for night, so night stays the default; day is the visitor's choice.
 */
export const themeInitScript = `(function(){try{if(localStorage.getItem("${KEY}")==="light")document.documentElement.classList.add("light")}catch(e){}})();`;

function setMeta(light: boolean) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? DAY : NIGHT);
}

type VT = { ready: Promise<void>; finished: Promise<void> };

/** Switches the theme and remembers it; the new one wipes across the page from a point. */
export function changeTheme(light: boolean, from?: { x: number; y: number }, onApply?: (light: boolean) => void) {
  const root = document.documentElement;
  if (root.classList.contains("light") === light) return;
  const apply = () => {
    // the chapter colours normally ease over a second; the wipe is the motion here
    root.classList.add("theme-switching");
    root.classList.toggle("light", light);
    try {
      localStorage.setItem(KEY, light ? "light" : "dark");
    } catch {}
    setMeta(light);
    onApply?.(light);
  };
  const done = () => requestAnimationFrame(() => root.classList.remove("theme-switching"));
  const start = (document as Document & { startViewTransition?: (cb: () => void) => VT }).startViewTransition;
  if (!start || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    done();
    return;
  }
  const x = from?.x ?? window.innerWidth - 40;
  const y = from?.y ?? 32;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  // set before the old picture is taken, so the bar and background wipe with the page as one image
  root.classList.add("theme-switching");
  const t = start.call(document, apply);
  t.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 760, easing: "cubic-bezier(0.76, 0, 0.24, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
  t.finished.then(done, done);
}

/**
 * Night / day switch. The new theme wipes across the page as a circle that grows from the
 * button (View Transitions API). Without it, or with reduced motion, it switches instantly.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const btn = useRef<HTMLButtonElement>(null);
  const [light, setLight] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const on = root.classList.contains("light");
      setLight(on);
      setMeta(on);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  const toggle = () => {
    const r = btn.current?.getBoundingClientRect();
    changeTheme(!light, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined, (on) => flushSync(() => setLight(on)));
  };

  const label = light ? "Switch to night mode" : "Switch to day mode";
  return (
    <button
      ref={btn}
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`group relative flex size-10 shrink-0 items-center justify-center border border-line-2 transition-colors duration-300 hover:border-fg ${className}`}
    >
      {/* a square that is half filled: the filled half turns over with the theme */}
      <span className="relative block size-4 border-[1.5px] border-fg" aria-hidden>
        <span
          className={`absolute inset-y-0 left-0 w-1/2 bg-fg transition-transform duration-700 ease-[var(--ease-out-expo)] ${light ? "translate-x-full" : ""}`}
        />
      </span>
    </button>
  );
}
