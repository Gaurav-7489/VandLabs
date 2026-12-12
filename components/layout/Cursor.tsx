"use client";

import { useEffect, useRef } from "react";

/**
 * Pointer follower plus magnetic buttons, box spotlights ([data-spot]) and tilt ([data-tilt]). Grows over links, shows "View" over elements with
 * data-cursor="view". Mouse/trackpad only; does nothing on touch or with reduced motion.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) {
      el.style.display = "none";
      return;
    }
    const pos = { x: -100, y: -100 };
    const cur = { x: -100, y: -100 };
    let magnet: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      el.classList.remove("is-hidden");
      const t = e.target as HTMLElement | null;
      const view = t?.closest<HTMLElement>("[data-cursor='view']");
      const link = t?.closest<HTMLElement>("a,button,summary,label,input,textarea,select");
      el.classList.toggle("is-view", !!view);
      el.classList.toggle("is-link", !view && !!link);
      if (label.current) label.current.textContent = view?.dataset.cursorLabel ?? "View";

      // pointer-following spotlight inside [data-spot] boxes
      const spot = t?.closest<HTMLElement>("[data-spot]");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      // gentle 3D tilt for [data-tilt] elements
      const tilt = t?.closest<HTMLElement>("[data-tilt]");
      if (tilt !== tilted) {
        if (tilted) tilted.style.transform = "";
        tilted = tilt ?? null;
      }
      if (tilted) {
        const r = tilted.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        tilted.style.transform = `perspective(900px) rotateX(${-ny * 10}deg) rotateY(${nx * 14}deg)`;
      }

      const btn = t?.closest<HTMLElement>(".btn");
      if (btn !== magnet) {
        if (magnet) magnet.style.transform = "";
        magnet = btn ?? null;
      }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
        magnet.style.transform = `translate3d(${dx}px,${dy}px,0)`;
      }
    };
    const onLeave = () => {
      el.classList.add("is-hidden");
      if (magnet) magnet.style.transform = "";
      if (tilted) tilted.style.transform = "";
      magnet = null;
      tilted = null;
    };
    const loop = () => {
      cur.x += (pos.x - cur.x) * 0.2;
      cur.y += (pos.y - cur.y) * 0.2;
      el.style.transform = `translate3d(${cur.x}px,${cur.y}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={dot} className="cursor-dot is-hidden" aria-hidden>
      <span ref={label}>View</span>
    </div>
  );
}
