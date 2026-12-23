"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll-scrubbed effects declared in markup:
 *   data-parallax="0.15"  moves the element against the scroll (fraction of its height)
 *   data-zoom             scales an image from 1.15 to 1 as it crosses the viewport
 *   data-settle           a panel tips up out of depth and comes to rest as it enters
 *   data-open             a light band opens to the full width as it enters (--open 0 to 1)
 *   data-drift="-8"       slides horizontally by N% across the viewport
 */
export function ScrollFx() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = parseFloat(el.dataset.parallax || "0.12");
        gsap.fromTo(
          el,
          { yPercent: -amt * 100 },
          { yPercent: amt * 100, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
        gsap.fromTo(el, { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom 30%", scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-settle]").forEach((el) => {
        gsap.fromTo(
          el,
          { rotateX: 16, scale: 0.93, transformPerspective: 1400, transformOrigin: "50% 0%" },
          { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top 98%", end: "top 38%", scrub: true } },
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-open]").forEach((el) => {
        gsap.fromTo(el, { "--open": 0 }, { "--open": 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        const amt = parseFloat(el.dataset.drift || "-8");
        gsap.fromTo(el, { xPercent: 0 }, { xPercent: amt, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.clearTimeout(id);
      ctx.revert();
    };
  }, [pathname]);
  return null;
}
