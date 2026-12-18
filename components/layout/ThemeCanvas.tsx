"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * The page is one canvas. Any section with data-theme (night, studio, intelligence, data, warm, contact, graphite, paper)
 * sets the palette of the whole page while it crosses the middle of the viewport. The colours
 * are registered CSS properties on <html>, so the change is a single eased transition.
 */
export function ThemeCanvas() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main [data-theme], footer[data-theme]"));
    const set = (theme?: string) => {
      if (!theme || theme === "night") delete root.dataset.theme;
      else root.dataset.theme = theme;
    };
    set(undefined);
    if (!sections.length) return;

    // A one-pixel band at the vertical centre: whichever section covers it owns the page.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) set((e.target as HTMLElement).dataset.theme);
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => {
      io.disconnect();
      set(undefined);
    };
  }, [pathname]);

  return null;
}
