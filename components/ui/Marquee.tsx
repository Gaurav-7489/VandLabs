"use client";

import { useEffect, useRef } from "react";

/**
 * An endless ticker. It drifts on its own, speeds up with the scroll, and turns to follow the
 * scroll's direction, easing back to its idle pace. Hovering slows it right down.
 * The list is read once by assistive technology; the repeated copies are hidden from it.
 */
export function Marquee({ items, className = "", speed = 60 }: { items: readonly string[]; className?: string; speed?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    const box = wrap.current;
    if (!el || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let x = 0;
    let dir = -1;
    let boost = 0;
    let hover = 1;
    let hoverTarget = 1;
    let lastY = window.scrollY;
    let prev = performance.now();
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { prev = performance.now(); raf = requestAnimationFrame(loop); }
    });
    io.observe(box);
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (Math.abs(dy) > 0.5) {
        dir = dy > 0 ? -1 : 1;
        boost = Math.min(14, boost + Math.abs(dy) * 0.06);
      }
      boost *= Math.exp(-dt * 3);
      hover += (hoverTarget - hover) * (1 - Math.exp(-dt * 6));
      const half = el.scrollWidth / 2;
      x += dir * speed * (1 + boost) * hover * dt;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const slow = () => { hoverTarget = 0.2; };
    const fast = () => { hoverTarget = 1; };
    box.addEventListener("pointerenter", slow);
    box.addEventListener("pointerleave", fast);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      box.removeEventListener("pointerenter", slow);
      box.removeEventListener("pointerleave", fast);
    };
  }, [speed]);

  const row = (copy: number) => (
    <ul className="marquee__row" aria-hidden={copy > 0 || undefined}>
      {items.map((t) => (
        <li key={t} className="marquee__item">
          {t}
          <span className="marquee__sep" aria-hidden>✶</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={wrap} className={`marquee ${className}`}>
      <div ref={track} className="marquee__track">
        {row(0)}
        {row(1)}
        {row(2)}
        {row(3)}
      </div>
    </div>
  );
}
