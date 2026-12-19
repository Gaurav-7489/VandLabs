"use client";

import { useEffect } from "react";

const SELECTOR = ".btn, [data-ink]";

/**
 * Ink ripple for every button. Tracks where the pointer enters and leaves a button so the CSS
 * fill spreads from (and drains back to) that point, and drops a ripple of ink where it is
 * pressed. One delegated listener for the whole document; reduced motion gets the fill only.
 */
export function InkRipple() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const setPoint = (el: HTMLElement, e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ix", `${e.clientX - r.left}px`);
      el.style.setProperty("--iy", `${e.clientY - r.top}px`);
    };
    const onOver = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(SELECTOR);
      if (el && !el.contains(e.relatedTarget as Node | null)) setPoint(el, e);
    };
    const onOut = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(SELECTOR);
      if (el && !el.contains(e.relatedTarget as Node | null)) setPoint(el, e);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || reduce.matches) return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(SELECTOR);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
      const drop = document.createElement("span");
      drop.className = "ink-drop";
      drop.setAttribute("aria-hidden", "true");
      drop.style.left = `${x}px`;
      drop.style.top = `${y}px`;
      drop.style.setProperty("--ink-size", `${size}px`);
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.appendChild(drop);
      drop.addEventListener("animationend", () => drop.remove(), { once: true });
    };
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);
  return null;
}
