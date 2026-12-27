"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { withGsap } from "@/lib/gsap";

/** seconds an effect takes to catch up with the scroll, so a fast flick or a finger still reads as one motion */
const GLIDE = 0.7;
const ALL = "[data-parallax], [data-zoom], [data-settle], [data-open], [data-drift], [data-grow], [data-words]";

/**
 * Scroll-scrubbed effects declared in markup:
 *   data-parallax="0.15"  moves the element against the scroll (fraction of its height)
 *   data-zoom             scales an image from 1.15 to 1 as it crosses the viewport
 *   data-settle           a panel tips up out of depth and comes to rest as it enters
 *   data-open             a light band opens to the full width as it enters (--open 0 to 1)
 *   data-drift="-8"       slides horizontally by N% across the viewport
 *   data-grow             a picture opens from a narrower crop to its full frame
 *   data-words            the words of a passage come up to full strength as it is read
 */
export function ScrollFx() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const undo = withGsap(document.querySelectorAll(ALL), ({ gsap, ScrollTrigger }) => {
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
    });
    // a card beyond the edge of a sliding row comes in when it is reached with the Tab key, and stays while it has the focus
    let raf = 0;
    const reach = (e: FocusEvent) => {
      const card = e.target as HTMLElement, row = card.closest<HTMLElement>("[data-drift]");
      if (!row || !card.matches(":focus-visible")) return;
      let x = parseFloat(row.style.translate) || 0;
      cancelAnimationFrame(raf);
      const hold = () => {
        const r = card.getBoundingClientRect(), room = window.innerWidth * 0.045, on = document.activeElement === card;
        const by = !on ? -x : r.left < room ? room - r.left : r.right > window.innerWidth - room ? window.innerWidth - room - r.right : 0;
        x += Math.abs(by) < 0.5 ? by : by * 0.16;
        row.style.translate = x ? `${x.toFixed(1)}px 0` : "";
        if (on || x) raf = requestAnimationFrame(hold);
      };
      hold();
    };
    document.addEventListener("focusin", reach);
    return () => {
      undo();
      cancelAnimationFrame(raf);
      document.removeEventListener("focusin", reach);
    };
  }, [pathname]);
  return null;
}
