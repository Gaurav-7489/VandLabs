"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import styles from "./PointerDepth.module.css";

/**
 * A shallow depth response to the pointer: the composition and its layers drift apart by a few
 * pixels (parallax), which keeps screenshot text crisp. It only writes two CSS variables on its own
 * element (no React state per frame); the tilt and any layers inside read them in CSS.
 * Only pointers that can hover precisely get it: touch devices and reduced motion keep the
 * static composition. Server components import PointerDepth.module.css directly for `.layer`.
 */
export function PointerDepth({
  children,
  shift = 2,
  className,
  innerClassName,
}: {
  children: ReactNode;
  /** maximum movement of the whole composition, in pixels */
  shift?: number;
  className?: string;
  innerClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let x = 0;
    let y = 0;
    const write = () => {
      raf = 0;
      el.style.setProperty("--px", x.toFixed(3));
      el.style.setProperty("--py", y.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches || reduced.matches) return;
      const r = el.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      el.setAttribute("data-active", "");
      if (!raf) raf = requestAnimationFrame(write);
    };
    const onLeave = () => {
      x = 0;
      y = 0;
      el.removeAttribute("data-active");
      if (!raf) raf = requestAnimationFrame(write);
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={`${styles.root} ${className ?? ""}`}>
      <div className={`${styles.tilt} ${innerClassName ?? ""}`} style={{ ["--shift" as string]: `${shift}px` } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}
