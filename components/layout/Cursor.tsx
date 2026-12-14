"use client";

import { useEffect, useRef } from "react";

/**
 * A soft ring that trails the system pointer (which stays visible) and grows over links and
 * buttons, or shows a label over elements with data-cursor="view". Mouse and trackpad only:
 * nothing is shown on touch screens or with reduced motion. It never takes pointer events,
 * and its animation loop sleeps once it has caught up with the pointer.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ring.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) {
      el.style.display = "none";
      return;
    }
    const pos = { x: -100, y: -100 };
    const cur = { x: -100, y: -100 };
    let raf = 0;
    let last = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      // frame-rate independent easing: catches up in roughly 150ms
      const k = 1 - Math.exp(-dt * 22);
      cur.x += (pos.x - cur.x) * k;
      cur.y += (pos.y - cur.y) * k;
      el.style.transform = `translate3d(${cur.x}px,${cur.y}px,0)`;
      if (Math.abs(pos.x - cur.x) + Math.abs(pos.y - cur.y) > 0.3) raf = requestAnimationFrame(step);
      else {
        raf = 0;
        last = 0;
      }
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (cur.x < 0) {
        cur.x = e.clientX;
        cur.y = e.clientY;
      }
      pos.x = e.clientX;
      pos.y = e.clientY;
      el.classList.remove("is-hidden");
      const t = e.target as HTMLElement | null;
      const view = t?.closest<HTMLElement>("[data-cursor='view']");
      const link = t?.closest<HTMLElement>("a,button,summary,label,select,[role='button']");
      const text = !link && t?.closest("input,textarea");
      el.classList.toggle("is-view", !!view);
      el.classList.toggle("is-link", !view && !!link);
      el.classList.toggle("is-hidden", !!text);
      if (label.current) label.current.textContent = view?.dataset.cursorLabel ?? "View";
      wake();
    };
    const onLeave = () => el.classList.add("is-hidden");
    const onDown = () => el.classList.add("is-down");
    const onUp = () => el.classList.remove("is-down");
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ring} className="cursor-ring is-hidden" aria-hidden>
      <span ref={label}>View</span>
    </div>
  );
}
