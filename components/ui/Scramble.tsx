"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/-_";
/** Glyphs change at 30 per second: fast enough to read as motion (never under 24 fps), calm enough to follow. */
const GLYPH_MS = 1000 / 30;

/**
 * Text decode: mono text that resolves from random glyphs, left to right, when it first comes
 * into view. With `hover`, it decodes again whenever the pointer or focus reaches the nearest
 * link or button. The real text is in the DOM from the start (SEO, no-JS, screen readers).
 */
export function Scramble({ text, className = "", delay = 0, hover = false }: { text: string; className?: string; delay?: number; hover?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let timer = 0;
    let running = false;
    const run = (dur = Math.min(1100, 300 + text.length * 14)) => {
      if (running) return;
      running = true;
      const start = performance.now();
      let lastSwap = -Infinity;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / dur);
        if (now - lastSwap >= GLYPH_MS || t === 1) {
          lastSwap = now;
          const done = Math.floor(t * text.length);
          let out = "";
          for (let i = 0; i < text.length; i++) {
            const c = text[i];
            out += i < done || c === " " || c === "\n" ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }
          el.textContent = out;
        }
        if (t < 1) raf = requestAnimationFrame(step);
        else {
          el.textContent = text;
          running = false;
        }
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          timer = window.setTimeout(() => run(), delay);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 10% 0px" },
    );
    io.observe(el);

    const host = hover ? el.closest<HTMLElement>("a,button") ?? el : null;
    const replay = () => run(Math.min(520, 220 + text.length * 22));
    host?.addEventListener("pointerenter", replay);
    host?.addEventListener("focus", replay);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      host?.removeEventListener("pointerenter", replay);
      host?.removeEventListener("focus", replay);
    };
  }, [text, delay, hover]);
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden>
        {text}
      </span>
    </span>
  );
}
