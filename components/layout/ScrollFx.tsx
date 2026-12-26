"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** seconds an effect takes to catch up with the scroll, so a fast flick or a finger still reads as one motion */
const GLIDE = 0.7;

/**
 * Scroll-scrubbed effects declared in markup:
 *   data-parallax="0.15"  moves the element against the scroll (fraction of its height)
 *   data-zoom             scales an image from 1.15 to 1 as it crosses the viewport
 *   data-settle           a panel tips up out of depth and comes to rest as it enters
 *   data-open             a light band opens to the full width as it enters (--open 0 to 1)
 *   data-drift="-8"       slides horizontally by N% across the viewport
 *   data-leave            a screen sinks back and fades as the next one covers it
 *   data-grow             a picture opens from a narrower crop to its full frame
 *   data-words            the words of a passage come up to full strength as it is read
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
          { yPercent: amt * 100, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: GLIDE } },
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
        gsap.fromTo(el, { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom 30%", scrub: GLIDE } });
      });
      gsap.utils.toArray<HTMLElement>("[data-settle]").forEach((el) => {
        gsap.fromTo(
          el,
          { rotateX: 16, scale: 0.93, transformPerspective: 1400, transformOrigin: "50% 0%" },
          { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top 98%", end: "top 38%", scrub: GLIDE } },
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-open]").forEach((el) => {
        gsap.fromTo(el, { "--open": 0 }, { "--open": 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: GLIDE } });
      });
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        const amt = parseFloat(el.dataset.drift || "-8");
        gsap.fromTo(el, { xPercent: 0 }, { xPercent: amt, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: GLIDE } });
      });
      gsap.utils.toArray<HTMLElement>("[data-leave]").forEach((el) => {
        gsap.fromTo(el, { yPercent: 0, opacity: 1 }, { yPercent: 14, opacity: 0.15, ease: "none", scrollTrigger: { trigger: el, start: "bottom 72%", end: "bottom top", scrub: GLIDE } });
      });
      gsap.utils.toArray<HTMLElement>("[data-grow]").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(8% 12% 8% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top 96%", end: "top 32%", scrub: GLIDE } });
      });
      gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
        gsap.fromTo(el.querySelectorAll("[data-w]"), { opacity: 0.22 }, { opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: el, start: "top 82%", end: "top 28%", scrub: GLIDE } });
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
