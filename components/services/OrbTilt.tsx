"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./OrbTilt.module.css";

const MAX_TILT = 5; // degrees, rotateX / rotateY
const MAX_ROLL = 0.6; // degrees, a slight secondary rotation
const MAX_SHIFT = 4; // px
const MAX_SCALE = 0.035; // just enough to keep the tilted image covering its frame

/**
 * A perspective response for a flat artwork inside a stationary frame. Only an inner layer
 * moves; the frame, the image and any entrance animation on the frame's wrapper are untouched.
 * The motion is damped in a rAF loop that stops as soon as it settles, and at rest the layer has
 * no transform at all, so the artwork sits exactly where it did before.
 * Fine pointers only; touch devices and reduced motion keep the static image.
 */
export function OrbTilt({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    const inner = layer.current;
    if (!el || !inner) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let raf = 0;

    const apply = () => {
      const m = Math.min(1, Math.hypot(cur.x, cur.y));
      if (Math.abs(cur.x) < 0.0005 && Math.abs(cur.y) < 0.0005) {
        inner.style.transform = "";
        inner.style.setProperty("--glare", "0");
        return;
      }
      inner.style.transform =
        `rotateX(${(-cur.y * MAX_TILT).toFixed(3)}deg) rotateY(${(cur.x * MAX_TILT).toFixed(3)}deg) ` +
        `rotateZ(${(cur.x * cur.y * MAX_ROLL).toFixed(3)}deg) ` +
        `translate3d(${(cur.x * MAX_SHIFT).toFixed(2)}px, ${(cur.y * MAX_SHIFT).toFixed(2)}px, 0) ` +
        `scale(${(1 + m * MAX_SCALE).toFixed(4)})`;
      inner.style.setProperty("--gx", `${(50 + cur.x * 40).toFixed(1)}%`);
      inner.style.setProperty("--gy", `${(50 + cur.y * 40).toFixed(1)}%`);
      inner.style.setProperty("--glare", m.toFixed(3));
    };

    const tick = () => {
      raf = 0;
      cur.x += (target.x - cur.x) * 0.12;
      cur.y += (target.y - cur.y) * 0.12;
      const settled = Math.abs(target.x - cur.x) < 0.0005 && Math.abs(target.y - cur.y) < 0.0005;
      if (settled) {
        cur.x = target.x;
        cur.y = target.y;
      }
      apply();
      if (!settled) raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches || reduced.matches) return;
      const r = el.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      start();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      start();
    };
    const onReduced = () => {
      if (reduced.matches) {
        target.x = target.y = cur.x = cur.y = 0;
        apply();
      }
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    reduced.addEventListener("change", onReduced);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      reduced.removeEventListener("change", onReduced);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={stage} className={styles.stage}>
      <div ref={layer} className={styles.layer}>
        {children}
        <span className={styles.glare} aria-hidden />
      </div>
    </div>
  );
}
