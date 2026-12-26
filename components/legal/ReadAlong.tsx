"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { follow } from "@/lib/follow";
import { clamp } from "@/lib/scene";

/** Sets --read on itself: how much of the text beside it has been read, 0 to 1. Where there is nothing to scroll along with, it fills by itself. */
export function ReadAlong({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!, page = el.parentElement!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, last = 0, at = 0;
    const goal = () => {
      const r = page.getBoundingClientRect(), long = r.height - window.innerHeight;
      return getComputedStyle(el).position !== "sticky" || long < 260 ? 1 : clamp((-r.top + 40) / long);
    };
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, to = goal();
      last = now;
      at = follow(at, to, dt, 5, 0.45);
      el.style.setProperty("--read", at.toFixed(4));
      raf = Math.abs(to - at) > 0.0005 ? requestAnimationFrame(frame) : 0;
    };
    const ask = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    el.style.setProperty("--read", "0");
    const wait = window.setTimeout(ask, 700);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { window.clearTimeout(wait); cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);
  return <div ref={box} className={className}>{children}</div>;
}
