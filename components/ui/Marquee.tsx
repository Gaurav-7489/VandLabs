"use client";

import { useEffect, useRef } from "react";

/**
 * Oversized type that drifts sideways forever and speeds up (or reverses) with scroll velocity.
 * Decorative: the same words appear elsewhere as real headings, so it is hidden from assistive tech.
 */
export function Marquee({ items, className = "", speed = 0.6 }: { items: string[]; className?: string; speed?: number }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let lastY = window.scrollY;
    let boost = 0;
    let dir = 1;
    let raf = 0;
    let half = el.scrollWidth / 2;
    const onResize = () => (half = el.scrollWidth / 2);
    window.addEventListener("resize", onResize);
    // the frame loop only runs while the band is on screen
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !reduce) {
        lastY = window.scrollY;
        raf = requestAnimationFrame(loop);
      }
    });
    const loop = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (Math.abs(dy) > 0.5) dir = dy > 0 ? 1 : -1;
      boost += (Math.min(40, Math.abs(dy)) * 0.35 - boost) * 0.08;
      x -= (speed + boost) * dir;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [speed]);

  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="px-[0.18em]">{t}</span>
          <span className="px-[0.18em] font-extralight text-accent">+</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={`overflow-hidden whitespace-nowrap select-none ${className}`} aria-hidden>
      <div ref={track} className="marquee-track">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}
