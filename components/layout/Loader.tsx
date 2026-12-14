"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Loading screen for returning visitors (first visits get the full intro instead).
 * A short cover while the fonts load, so text never jumps between typefaces. It never waits for
 * images or the 3D field, and lifts after at most 700ms.
 */
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("is-loading")) return;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    const started = performance.now();
    const ready = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 700))]);
    let cancelled = false;
    void ready.then(() => {
      const wait = Math.max(0, 450 - (performance.now() - started));
      window.setTimeout(() => {
        if (cancelled) return;
        const el = ref.current;
        el?.classList.add("is-leaving");
        html.classList.remove("is-loading");
        window.dispatchEvent(new Event("vl:intro-done"));
        (window as unknown as { __lenis?: { start(): void } }).__lenis?.start();
        if (el)
          gsap.to(el, {
            clipPath: "inset(0 0 100% 0)",
            duration: 0.6,
            ease: "power3.inOut",
            onComplete: () => el.classList.remove("is-leaving"),
          });
      }, wait);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div ref={ref} className="loader" aria-hidden style={{ clipPath: "inset(0 0 0% 0)" }}>
      <div className="flex flex-col items-center gap-8">
        <svg viewBox="300 320 660 470" className="loader-mark h-14 w-auto">
          <path d="M325 340H442L612 620L556 722Z" />
          <path d="M762 450H822L652 697H937L898 765H548Z" />
        </svg>
        <div className="h-px w-40 overflow-hidden bg-line">
          <div className="loader-bar h-px w-full bg-fg" />
        </div>
      </div>
    </div>
  );
}
