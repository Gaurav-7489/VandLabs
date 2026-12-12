"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Marks [data-reveal] elements with `data-in` just before they enter the viewport. An attribute,
 * not a class, so React re-rendering an element's className never hides it again.
 * Elements that a jump (anchor link, programmatic scroll) carries past without ever intersecting
 * are revealed too, so content is never left hidden above the reader.
 */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px 12% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    let raf = 0;
    const sweep = () => {
      raf = 0;
      const limit = window.innerHeight * 1.12;
      for (const el of els) {
        if (!el.hasAttribute("data-in") && el.getBoundingClientRect().top < limit) {
          el.setAttribute("data-in", "");
          io.unobserve(el);
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sweep);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);
  return null;
}
