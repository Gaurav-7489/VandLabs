"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { sound } from "@/lib/sound";

/**
 * Page transitions for every internal link: a column curtain rises, the route changes
 * underneath, then the curtain lifts away. Links keep working as normal links
 * (middle-click, new tab, no JavaScript).
 */
export function Transitions() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pending = useRef<string | null>(null);
  const fallback = useRef(0);

  const reveal = useCallback(() => {
    window.clearTimeout(fallback.current);
    pending.current = null;
    const cols = root.current?.querySelectorAll("i") ?? [];
    gsap
      .timeline()
      .to(label.current, { opacity: 0, y: -12, duration: 0.25, ease: "power2.in" })
      .set(cols, { transformOrigin: "50% 0%" })
      .to(cols, { scaleY: 0, duration: 0.7, ease: "power4.inOut", stagger: 0.045 }, "-=0.05")
      .set(label.current, { y: 12 });
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) {
        if (url.hash) return; // in-page anchor
        if (url.search === location.search) {
          e.preventDefault();
          const lenis = (window as unknown as { __lenis?: { scrollTo(y: number): void } }).__lenis;
          if (lenis) lenis.scrollTo(0);
          else window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      }
      e.preventDefault();
      const href = url.pathname + url.search + url.hash;
      if (reduce) {
        router.push(href);
        return;
      }
      if (pending.current) return;
      pending.current = href;
      sound.play("nav");
      if (label.current) label.current.textContent = a.dataset.transitionLabel || a.textContent?.trim().slice(0, 40) || "";
      const cols = root.current?.querySelectorAll("i") ?? [];
      gsap.killTweensOf(cols);
      gsap.set(cols, { transformOrigin: "50% 100%" });
      gsap
        .timeline()
        .to(cols, { scaleY: 1, duration: 0.55, ease: "power4.inOut", stagger: 0.045 })
        .to(label.current, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, "-=0.25")
        .add(() => {
          router.push(href);
          window.clearTimeout(fallback.current);
          fallback.current = window.setTimeout(reveal, 4000);
        });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [router, reveal]);

  useEffect(() => {
    if (pending.current) {
      // give the new page a frame to paint before lifting the curtain
      const id = requestAnimationFrame(() => requestAnimationFrame(reveal));
      return () => cancelAnimationFrame(id);
    }
  }, [pathname, reveal]);

  return (
    <div ref={root} className="curtain" aria-hidden>
      <i />
      <i />
      <i />
      <i />
      <i />
      <span
        ref={label}
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[12px] uppercase tracking-[0.2em] text-mute"
        style={{ opacity: 0, transform: "translateY(12px)" }}
      />
    </div>
  );
}
