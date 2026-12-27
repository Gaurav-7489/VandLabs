"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * One surface under a run of sections. A section does not paint its own block of color; it asks for a
 * step (data-tone="paper"), and as it takes over the screen the whole surface eases there. So the page
 * never shows a hard edge between two sections. The surface is a layer of its own (.tone-ground in globals.css).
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
  return <div ref={ref} className="tones"><div className="tone-ground" aria-hidden />{children}</div>;
}
