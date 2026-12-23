"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Where a page sits in the site, so a route change can move the way the reader is going. */
const ORDER = ["", "studio", "intelligence", "services", "works", "products", "about", "contact"];
const place = (path: string) => {
  const parts = path.split("/").filter(Boolean);
  const top = ORDER.indexOf(parts[0] ?? "");
  return (top < 0 ? ORDER.length : top) + (parts.length - 1) * 0.1;
};

/**
 * Lenis smoothing for wheel/trackpad. It never hijacks or snaps scrolling; native
 * keyboard, touch and scrollbar behaviour are preserved. Disabled for reduced motion.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add("js");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.registerPlugin(ScrollTrigger);
    // Lenis only smooths wheel input; touch-only devices scroll natively and skip its per-frame work
    const touchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (reduce || touchOnly) return;

    // a long, soft follow: each wheel step carries on gliding rather than arriving
    const lenis: Lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 0.8,
      smoothWheel: true,
      syncTouch: false,
      // A speed limit. A hard flick asks for several screens at once; the page only ever runs a set
      // distance ahead of itself, so no scene is thrown past. Pinned scenes are held closer.
      virtualScroll: (data) => {
        if (data.event.type !== "wheel") return true;
        const mid = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
        const room = window.innerHeight * (mid?.closest("[data-pin]") ? 0.2 : 0.42);
        const ahead = lenis.targetScroll - lenis.animatedScroll;
        const next = Math.max(-room, Math.min(room, ahead + data.deltaY));
        data.deltaY = next - ahead;
        return true;
      },
    });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  // Scroll memory: a new page starts at the top (or at its #anchor); Back and Forward return to where
  // the reader was. Positions are saved when a link is followed or history moves, before the page changes.
  const current = useRef(pathname);
  const popped = useRef(false);
  useEffect(() => {
    const key = (p: string) => `vl-scroll:${p}`;
    const save = () => {
      try {
        sessionStorage.setItem(key(current.current), String(Math.round(window.scrollY)));
      } catch {}
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || (a as HTMLAnchorElement).origin !== window.location.origin) return;
      save();
      const up = place((a as HTMLAnchorElement).pathname) < place(window.location.pathname);
      document.documentElement.dataset.nav = up ? "up" : "down";
    };
    const onPop = () => {
      save();
      popped.current = true;
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  // before paint, so the arriving page is already at its place when the route transition draws it
  useLayoutEffect(() => {
    if (current.current === pathname) return;
    current.current = pathname;
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    const go = (y: number) => {
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    };
    let target = 0;
    if (popped.current) {
      popped.current = false;
      const saved = Number(sessionStorage.getItem(`vl-scroll:${pathname}`));
      if (Number.isFinite(saved)) target = saved;
    }
    const hash = window.location.hash.slice(1);
    const el = !target && hash ? document.getElementById(decodeURIComponent(hash)) : null;
    const land = () => go(el ? el.getBoundingClientRect().top + window.scrollY - 80 : target);
    land();
    // and once more when the new page has its full height
    const raf = requestAnimationFrame(() => {
      lenis?.resize();
      land();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
