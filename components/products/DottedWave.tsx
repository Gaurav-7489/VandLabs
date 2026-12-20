"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./DottedWave.module.css";

/**
 * A perspective field of small dots rolling like a slow swell, drawn on one 2D canvas inside its
 * own bounded band. One loop, which runs only while the band is on screen, the tab is visible
 * and the visitor has not paused it. No React state changes per frame. The pointer can raise a
 * gentle crest, read from a passive window listener, so the band never captures input.
 * Reduced motion: a single still frame and no control.
 */
export function DottedWave() {
  const band = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const pausedRef = useRef(false);
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    kick.current();
  }, [paused]);

  useEffect(() => {
    const root = band.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!root || !cv || !ctx) return;

    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(rm.matches);

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let visible = false;
    let raf = 0;
    let t = 0;
    let last = 0;
    let fg = "#fff";
    let accent = "#f63131";
    const pointer = { x: -1, tx: -1, k: 0, tk: 0 };

    const readColours = () => {
      const cs = getComputedStyle(root);
      fg = cs.getPropertyValue("--color-fg").trim() || fg;
      accent = cs.getPropertyValue("--color-accent").trim() || accent;
    };

    const resize = () => {
      const r = root.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      const small = w < 768;
      dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cols = small ? 72 : 132;
      rows = small ? 11 : 15;
      draw();
    };

    /* The control's box, in canvas pixels, plus a margin: no dot is drawn inside it. */
    const clearZone = () => {
      const b = control.current?.getBoundingClientRect();
      const r = root.getBoundingClientRect();
      if (!b) return null;
      const m = 14;
      return { x0: b.left - r.left - m, y0: b.top - r.top - m, x1: b.right - r.left + m, y1: b.bottom - r.top + m };
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const zone = clearZone();
      const horizon = h * 0.16;
      const camH = 1;
      const zNear = 1;
      const zFar = 5.5;
      const focal = (h * 0.9 - horizon) / camH;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.k += (pointer.tk - pointer.k) * 0.06;
      for (let j = 0; j < rows; j++) {
        // rows evenly spaced on screen (linear in 1/z), so the far field does not bunch into streaks
        const z = 1 / (1 / zFar + ((1 / zNear - 1 / zFar) * j) / (rows - 1));
        // a fixed world width, so columns converge toward the horizon like a real plane
        const span = ((w * 1.2) / focal) * 2.6;
        const near = 1 - (z - zNear) / (zFar - zNear);
        for (let i = 0; i < cols; i++) {
          const u = i / (cols - 1);
          const x = (u - 0.5) * span;
          let y =
            0.16 * Math.sin(x * 1.6 + t * 0.9 + z * 0.7) +
            0.1 * Math.sin(z * 2.3 - t * 0.6 + x * 0.4) +
            0.05 * Math.sin((x + z) * 3.1 + t * 1.3);
          if (pointer.k > 0.01) {
            const d = (u - pointer.x) * 6;
            y += 0.22 * pointer.k * near * Math.exp(-d * d);
          }
          const sx = w / 2 + (x * focal) / z;
          const sy = horizon + ((camH - y) * focal) / z;
          if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
          if (zone && sx > zone.x0 && sx < zone.x1 && sy > zone.y0 && sy < zone.y1) continue;
          const size = 0.7 + 1.5 * near;
          const red = (i * 7 + j * 13) % 41 === 0;
          ctx.globalAlpha = (red ? 0.85 : 0.22 + 0.55 * near) * (0.55 + 0.45 * (y + 0.3));
          ctx.fillStyle = red ? accent : fg;
          ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      t += dt;
      draw();
      schedule();
    };
    function schedule() {
      if (raf || !visible || document.hidden || pausedRef.current || rm.matches) {
        if (!raf) last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    kick.current = () => {
      if (pausedRef.current) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
      schedule();
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      schedule();
    });
    io.observe(root);
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    const onVis = () => schedule();
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e: PointerEvent) => {
      if (!visible || e.pointerType !== "mouse") return;
      const r = root.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      pointer.tx = (e.clientX - r.left) / r.width;
      pointer.tk = inside ? 1 : 0;
      if (pointer.x < 0) pointer.x = pointer.tx;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const mo = new MutationObserver(() => {
      readColours();
      if (!raf) draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const onRm = () => {
      setReduced(rm.matches);
      schedule();
      draw();
    };
    rm.addEventListener("change", onRm);

    readColours();
    resize();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      rm.removeEventListener("change", onRm);
      kick.current = () => {};
    };
  }, []);

  return (
    <div ref={band} className={styles.band}>
      <canvas ref={canvas} className={styles.canvas} aria-hidden />
      {!reduced && (
        <button
          ref={control}
          type="button"
          className={styles.control}
          aria-label={paused ? "Play background animation" : "Pause background animation"}
          onClick={() => setPaused((v) => !v)}
        >
          {paused ? <Play className="size-3.5" strokeWidth={1.75} aria-hidden /> : <Pause className="size-3.5" strokeWidth={1.75} aria-hidden />}
        </button>
      )}
    </div>
  );
}
