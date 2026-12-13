"use client";

import { useEffect, useRef } from "react";

/**
 * A statement whose words brighten one by one as it scrolls through the viewport.
 * Words not yet reached stay readable (soft grey, never faded out). The first `lead` words
 * start bright. Without JS, or with reduced motion, every word is bright.
 */
export function WordReveal({ text, lead = 0, className = "" }: { text: string; lead?: number; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-w]"));
    let last = -1;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.5)));
      const n = Math.round(lead + p * (spans.length - lead));
      if (n === last) return;
      spans.forEach((s, i) => (s.style.color = i < n ? "var(--color-fg)" : "var(--color-soft)"));
      last = n;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) window.addEventListener("scroll", onScroll, { passive: true });
      else window.removeEventListener("scroll", onScroll);
    });
    io.observe(el);
    update();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [lead]);

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} data-w className="transition-colors duration-500">
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
