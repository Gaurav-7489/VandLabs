"use client";

/** The button's little helper: a paper plane that takes off from it and flies to the top. */
function takeOff(from: HTMLElement) {
  const r = from.getBoundingClientRect(), up = -(r.top + 120), plane = document.createElement("div");
  plane.setAttribute("aria-hidden", "true");
  Object.assign(plane.style, { position: "fixed", left: `${r.right - 26}px`, top: `${r.top - 18}px`, width: "30px", zIndex: "60", pointerEvents: "none" });
  plane.innerHTML = '<svg viewBox="0 0 40 52" style="display:block;overflow:visible"><path d="M20 0 1 46l16-7zM20 0l19 46-16-7z" fill="var(--color-accent)"/><path d="M20 0l-3 39 3 13 3-13z" fill="var(--color-fg)"/></svg>';
  document.body.append(plane);
  plane
    .animate(
      [
        { transform: "translate(0, 0) rotate(0) scale(0.5)", opacity: 0 },
        { transform: `translate(-14px, ${up * 0.12}px) rotate(-10deg) scale(1)`, opacity: 1, offset: 0.2 },
        { transform: `translate(-46px, ${up * 0.5}px) rotate(6deg) scale(1.15)`, opacity: 1, offset: 0.55 },
        { transform: `translate(12px, ${up}px) rotate(14deg) scale(1.3)`, opacity: 1 },
      ],
      { duration: 1500, easing: "cubic-bezier(0.45, 0, 0.35, 1)" },
    )
    .finished.finally(() => plane.remove());
}

/** Smooth return to the top: uses the page's Lenis instance when present, native scrolling otherwise. */
export function BackToTop({ className = "" }: { className?: string }) {
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = (window as unknown as { __lenis?: { scrollTo(y: number, o?: { duration?: number }): void } }).__lenis;
    if (!still) takeOff(e.currentTarget);
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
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
