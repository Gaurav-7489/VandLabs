"use client";

import { useEffect, useRef } from "react";

/**
 * A statement whose words darken one by one as it scrolls through the viewport.
 * The first `lead` words start dark. Without JS (or with reduced motion) all words are dark.
 */
export function WordReveal({ text, lead = 0, className = "" }: { text: string; lead?: number; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-w]"));
    let raf = 0;
    let last = -1;
    // only run the frame loop while the statement is on screen
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
    });
    const loop = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.55 + r.height * 0.5)));
      const n = Math.round(lead + p * (spans.length - lead));
      if (n !== last) {
        spans.forEach((s, i) => {
          const on = i < n;
          s.style.color = on ? "var(--color-fg)" : "var(--color-soft)";
          s.style.opacity = on ? "1" : i < n + 3 ? "0.75" : "0.45";
        });
        last = n;
      }
      raf = requestAnimationFrame(loop);
    };
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [lead]);

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} data-w className="transition-[color,opacity] duration-500">
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
