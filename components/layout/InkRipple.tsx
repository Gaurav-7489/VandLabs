"use client";

import { useEffect } from "react";

const SELECTOR = ".btn, [data-ink]";

/**
 * Ink ripple for every button. Tracks where the pointer enters and leaves a button so the CSS
 * fill spreads from (and drains back to) that point, and drops a ripple of ink where it is
 * pressed. Primary buttons also lean a few pixels toward a mouse. One delegated listener for the whole document; reduced motion gets the fill only.
 */
export function InkRipple() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const setPoint = (el: HTMLElement, e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ix", `${e.clientX - r.left}px`);
      el.style.setProperty("--iy", `${e.clientY - r.top}px`);
    };
    // the lean is written as --mx/--my, which only the button's own "translate" reads
    let leaning: HTMLElement | null = null;
    const rest = () => {
      leaning?.style.removeProperty("--mx");
      leaning?.style.removeProperty("--my");
      leaning = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduce.matches) return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(".btn-primary") ?? null;
      if (el !== leaning) rest();
      if (!el) return;
      leaning = el;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(1)}px`);
      el.style.setProperty("--my", `${(((e.clientY - r.top) / r.height - 0.5) * 6).toFixed(1)}px`);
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
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      rest();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);
  return null;
}
