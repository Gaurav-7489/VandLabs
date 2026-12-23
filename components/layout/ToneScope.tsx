"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * One surface under a run of sections. A section does not paint its own block of colour; it names a tone
 * (data-tone="paper" or "dark"), and as it takes over the screen the whole surface, type, lines and
 * accents included, turns to that tone together. So the page never shows a hard edge between two
 * sections. Sections without a tone use the page's own colours. Styles: .tones in globals.css.
 */
export function ToneScope({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const bands = Array.from(root.querySelectorAll<HTMLElement>("[data-tone]"));
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = window.innerHeight * 0.58;
      let tone = "";
      // the innermost band on the line wins: a dark article may close a light section
      for (const b of bands) {
        const r = b.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) tone = b.dataset.tone ?? "";
      }
      if (root.dataset.surface !== tone) root.dataset.surface = tone;
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);
  return <div ref={ref} className="tones">{children}</div>;
}
