"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Tag = "p" | "h2" | "h3" | "blockquote" | "span";

/**
 * Text that fills in word by word as it is scrolled through: words start faint and light up in
 * reading order between the element entering the lower part of the screen and reaching its middle.
 * One CSS variable (--p) drives every word, so a long paragraph costs one style write per frame.
 * Without JavaScript, or with reduced motion, the text is simply shown.
 */
export function ScrollWords({ as = "p", text, className, start = 0.88, end = 0.42, before, after }: {
  as?: Tag;
  text: string;
  className?: string;
  /** viewport fractions where the fill starts and completes, measured at the element's top */
  start?: number;
  end?: number;
  before?: React.ReactNode;
  after?: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(/\s+/);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // progress runs as the element's middle travels from `start` to `end` of the viewport
      const mid = r.top + Math.min(r.height, vh) * 0.5;
      const p = (start * vh - mid) / ((start - end) * vh);
      el.style.setProperty("--p", String(Math.min(1, Math.max(0, p)).toFixed(4)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [start, end]);

  const Tag = as as "p";
  return (
    <Tag ref={ref as React.RefObject<HTMLParagraphElement>} className={`scroll-words ${className ?? ""}`} style={{ "--n": words.length } as CSSProperties} aria-label={text}>
      {before}
      {words.map((w, i) => (
        <span key={i} aria-hidden className="scroll-words__w" style={{ "--i": i } as CSSProperties}>
          {w}{i < words.length - 1 ? " " : ""}
        </span>
      ))}
      {after}
    </Tag>
  );
}
