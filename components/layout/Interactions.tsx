"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Pointer interactions declared in markup, for fine pointers only and never with reduced motion:
 *   .btn, [data-magnetic]   pulled a few pixels toward the pointer, springing back on leave
 *   [data-tilt]             tilts in 3D toward the pointer
 *   [data-spot]             a soft light follows the pointer across it (--mx/--my)
 *   [data-cursor="View"]    the cursor ring grows and shows the label
 * Plus the cursor ring itself, which follows the pointer with a little lag.
 */
export function Interactions() {
  const pathname = usePathname();
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    const root = document.documentElement;
    root.classList.add("has-ring");

    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;
    const pos = { x: -100, y: -100 };
    const at = { x: -100, y: -100 };
    let mode = "";
    let shown = false;

    const release = (el: HTMLElement | null, kind: "magnet" | "tilt") => {
      if (!el) return;
      if (kind === "magnet") el.style.translate = "";
      else {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      }
    };

    const onMove = (e: Pick<PointerEvent, "clientX" | "clientY" | "target"> & { pointerType?: string }) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!shown) {
        shown = true;
        at.x = pos.x;
        at.y = pos.y;
        ring.current?.classList.add("is-on");
      }
      const t = e.target instanceof Element ? e.target : null;

      const m = t?.closest<HTMLElement>(".btn, [data-magnetic]") ?? null;
      if (m !== magnet) { release(magnet, "magnet"); magnet = m; }
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const cap = (v: number, n: number) => Math.max(-n, Math.min(n, v));
        m.style.translate = `${cap(dx * 0.22, 10).toFixed(1)}px ${cap(dy * 0.32, 6).toFixed(1)}px`;
      }

      const tl = t?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tl !== tilt) { release(tilt, "tilt"); tilt = tl; }
      if (tl) {
        const r = tl.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        tl.style.setProperty("--rx", `${(-ny * 6).toFixed(2)}deg`);
        tl.style.setProperty("--ry", `${(nx * 8).toFixed(2)}deg`);
      }

      const sp = t?.closest<HTMLElement>("[data-spot]");
      if (sp) {
        const r = sp.getBoundingClientRect();
        sp.style.setProperty("--mx", `${e.clientX - r.left}px`);
        sp.style.setProperty("--my", `${e.clientY - r.top}px`);
      }

      const c = t?.closest<HTMLElement>("[data-cursor]");
      const next = c ? "label" : t?.closest("a, button, [role=button], input, textarea, select, label") ? "link" : "";
      if (next !== mode || (c && label.current && label.current.textContent !== c.dataset.cursor)) {
        mode = next;
        if (label.current) label.current.textContent = c?.dataset.cursor ?? "";
        if (ring.current) ring.current.dataset.mode = mode;
      }
    };
    const onLeave = () => {
      shown = false;
      ring.current?.classList.remove("is-on");
      release(magnet, "magnet");
      release(tilt, "tilt");
      magnet = tilt = null;
    };

    let raf = 0;
    const loop = () => {
      at.x += (pos.x - at.x) * 0.2;
      at.y += (pos.y - at.y) * 0.2;
      if (ring.current) ring.current.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // content scrolls under a still pointer: look again at what is under it
    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf || !shown) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        onMove({ clientX: pos.x, clientY: pos.y, target: document.elementFromPoint(pos.x, pos.y) });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(scrollRaf);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
      root.classList.remove("has-ring");
    };
  }, [pathname]);

  return (
    <div ref={ring} className="cursor-ring" aria-hidden>
      <span className="cursor-ring__dot">
        <span ref={label} className="cursor-ring__label" />
      </span>
    </div>
  );
}
