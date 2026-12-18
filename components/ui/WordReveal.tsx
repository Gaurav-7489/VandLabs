"use client";

import { useEffect, useRef } from "react";

/**
 * A statement whose words darken one by one as it scrolls through the viewport.
 * The first `lead` words start lit. Words listed in `emphasis` light up in the chapter accent.
 * Without JS (or with reduced motion) all words are lit.
 */
export function WordReveal({
  text,
  lead = 0,
  emphasis = [],
  className = "",
}: {
  text: string;
  lead?: number;
  emphasis?: string[];
  className?: string;
}) {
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
          // emphasised words get a highlighter mark that runs a little past their letters
          if (s.dataset.em) s.toggleAttribute("data-lit", on);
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
        <span
          key={i}
          data-w
          data-em={emphasis.includes(w.replace(/[^\p{L}]/gu, "")) ? "1" : undefined}
          className="transition-[color,opacity] duration-500"
        >
          {emphasis.includes(w.replace(/[^\p{L}]/gu, "")) ? <span className="hl hl-word">{w}</span> : w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
