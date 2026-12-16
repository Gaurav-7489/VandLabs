"use client";

/** Smooth return to the top: uses the page's Lenis instance when present, native scrolling otherwise. */
export function BackToTop({ className = "" }: { className?: string }) {
  const onClick = () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo(y: number, o?: { duration?: number }): void } }).__lenis;
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };
  return (
    <button type="button" onClick={onClick} className={`group inline-flex items-center gap-2 ${className}`}>
      Back to top
      <span className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden>
        ↑
      </span>
    </button>
  );
}
