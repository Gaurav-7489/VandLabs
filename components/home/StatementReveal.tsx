"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Marks its element with `data-in` once, as it first nears the viewport. The CSS that hides the
 * capsule images is scoped to `.js` and to this element not yet having `data-in`, so without
 * JavaScript, or without IntersectionObserver, everything is simply shown.
 */
export function StatementReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.setAttribute("data-in", "");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute("data-in", "");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} data-statement-stage>
      {children}
    </div>
  );
}
