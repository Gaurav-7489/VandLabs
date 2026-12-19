"use client";

import { useEffect, useRef } from "react";

const LETTERS = "VANDLABS".split("");

/**
 * The full-width hairline wordmark, made interactive: each letter thickens as the pointer
 * passes over it (Inter's variable weight axis), then relaxes back to a hairline.
 * On touch devices it breathes slowly instead. Always spans its container exactly.
 */
export function LiveWordmark({ className = "", base = 100, peak = 640 }: { className?: string; base?: number; peak?: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const spans = useRef<(SVGTSpanElement | null)[]>([]);

  useEffect(() => {
    const el = svg.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const weights = LETTERS.map(() => base);
    let px = -1;
    let raf = 0;
    let visible = false;
    // the loop only runs while the wordmark is on screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const inside = e.clientY > r.top - 140 && e.clientY < r.bottom + 140;
      px = inside ? (e.clientX - r.left) / r.width : -1;
    };
    const onLeave = () => (px = -1);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    const start = performance.now();
    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      {
        const t = (now - start) / 1000;
        LETTERS.forEach((_, i) => {
          const c = (i + 0.5) / LETTERS.length;
          let target = base;
          if (px >= 0) target = base + (peak - base) * Math.exp(-Math.pow((px - c) / 0.11, 2));
          else if (!fine) target = base + (peak - base) * 0.35 * Math.pow(Math.max(0, Math.sin(t * 0.9 - i * 0.55)), 6);
          weights[i] += (target - weights[i]) * 0.12;
          const s = spans.current[i];
          if (s) s.style.fontWeight = String(Math.round(weights[i]));
        });
      }
      raf = requestAnimationFrame(loop);
    };
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [base, peak]);

  return (
    <svg ref={svg} viewBox="0 0 1000 132" className={className} role="img" aria-label="VandLabs" preserveAspectRatio="xMidYMid meet">
      <text
        x="2"
        y="124"
        textLength="996"
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display), Inter, sans-serif", fontSize: 160, fontWeight: base }}
      >
        {LETTERS.map((l, i) => (
          <tspan
            key={i}
            ref={(n) => {
              spans.current[i] = n;
            }}
          >
            {l}
          </tspan>
        ))}
      </text>
    </svg>
  );
}
