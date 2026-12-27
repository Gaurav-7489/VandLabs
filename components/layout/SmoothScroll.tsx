"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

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
 * It is fetched after the page has opened (until then the wheel scrolls as the browser does it),
 * and does nothing between two scrolls.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Lenis only smooths wheel input; touch-only devices scroll natively and skip its per-frame work
    const touchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (reduce || touchOnly) return;

    let lenis: Lenis | null = null, over = false;
    import("lenis").then(({ default: Smooth }) => {
      if (over) return;
      // the page goes exactly as far as the wheel asks; each step glides to rest instead of stopping
      lenis = new Smooth({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, autoRaf: true });
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    }, () => {});
    // whoever goes on with the Tab key is taken there: a glide that is still under way must not pull the page back
    const tab = (e: KeyboardEvent) => { if (e.key === "Tab") lenis?.reset(); };
    window.addEventListener("keydown", tab, true);
    return () => {
      over = true;
      window.removeEventListener("keydown", tab, true);
      lenis?.destroy();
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
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
