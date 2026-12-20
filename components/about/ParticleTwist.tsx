"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./ParticleTwist.module.css";

const TAU = Math.PI * 2;
const BLUR_LEVELS = 6;

/* Pre-drawn dot sprites, from sharp to soft: depth of field without a per-frame blur filter. */
function makeSprites(colour: string) {
  const out: HTMLCanvasElement[] = [];
  for (let b = 0; b < BLUR_LEVELS; b++) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const core = 0.34 - b * 0.055; // the solid part shrinks as the soft halo grows
    // an alpha mask (white to clear), then tinted, so soft edges carry no dark fringe
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(Math.max(0.04, core), "rgba(255,255,255,1)");
    grad.addColorStop(Math.min(1, core + 0.08 + b * 0.12), "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = colour;
    g.fillRect(0, 0, 64, 64);
    out.push(c);
  }
  return out;
}

/**
 * A twisting sheet of particles in depth, set in its own band between two sections of the
 * About page. Near particles are larger and softer (depth of field), each one drifts a little
 * off the grid (chaotic mode), and the cursor pushes them aside. One 2D canvas, one loop that
 * runs only while the band is on screen and the tab is visible, no React state per frame.
 * The band is clipped and its edges fade, so particles never reach the text around it.
 * Reduced motion: a single still frame and no control.
 */
export function ParticleTwist() {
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

    let w = 1;
    let h = 1;
    let dpr = 1;
    let n = 0;
    let cols = 0;
    let rows = 0;
    let visible = false;
    let raf = 0;
    let t = 0;
    let last = 0;
    let sprites: HTMLCanvasElement[] = [];
    let redSprites: HTMLCanvasElement[] = [];
    // per particle: grid coords, jitter phases and frequencies, cursor displacement
    let gu = new Float32Array(0);
    let gv = new Float32Array(0);
    let ph = new Float32Array(0);
    let fr = new Float32Array(0);
    let red = new Uint8Array(0);
    let dx = new Float32Array(0);
    let dy = new Float32Array(0);
    const pointer = { x: 0, y: 0, on: false };

    const rand = (i: number) => {
      const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    const build = () => {
      const small = w < 768;
      cols = small ? 46 : 92;
      rows = small ? 12 : 20;
      n = cols * rows;
      gu = new Float32Array(n);
      gv = new Float32Array(n);
      ph = new Float32Array(n * 3);
      fr = new Float32Array(n * 3);
      red = new Uint8Array(n);
      dx = new Float32Array(n);
      dy = new Float32Array(n);
      for (let j = 0, k = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++, k++) {
          // a grid, loosened: each point sits up to a quarter of a cell off its place
          gu[k] = ((i + (rand(k) - 0.5) * 0.5) / (cols - 1)) * 2 - 1;
          gv[k] = ((j + (rand(k + 9e3) - 0.5) * 0.5) / (rows - 1)) * 2 - 1;
          for (let a = 0; a < 3; a++) {
            ph[k * 3 + a] = rand(k * 3 + a + 2e4) * TAU;
            fr[k * 3 + a] = 0.25 + rand(k * 3 + a + 5e4) * 0.7;
          }
          red[k] = rand(k + 8e4) < 0.035 ? 1 : 0;
        }
      }
    };

    const readColours = () => {
      const cs = getComputedStyle(root);
      const fg = cs.getPropertyValue("--color-fg").trim() || "#ffffff";
      const accent = cs.getPropertyValue("--color-accent").trim() || "#f63131";
      sprites = makeSprites(fg);
      redSprites = makeSprites(accent);
    };

    const resize = () => {
      const r = root.getBoundingClientRect();
      const nw = Math.max(1, r.width);
      const rebuild = (nw < 768) !== (w < 768) || n === 0;
      w = nw;
      h = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.25 : 1.5);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      if (rebuild) build();
      draw();
    };

    const clearZone = () => {
      const b = control.current?.getBoundingClientRect();
      if (!b) return null;
      const r = root.getBoundingClientRect();
      const m = 16;
      return { x0: b.left - r.left - m, y0: b.top - r.top - m, x1: b.right - r.left + m, y1: b.bottom - r.top + m };
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!sprites.length) return;
      const zone = clearZone();
      const camZ = 3.2;
      const focal = (w * 0.62 * camZ) / 1.5;
      const ky = Math.min(1, (h * 0.36) / ((0.55 * focal) / camZ)); // keep the sheet inside the band
      const yaw = 0.38;
      const cy = Math.cos(yaw);
      const sy0 = Math.sin(yaw);
      const twist = 1.7 + 0.35 * Math.sin(t * 0.22);
      const R = Math.min(130, w * 0.12);
      for (let k = 0; k < n; k++) {
        const u = gu[k];
        const v = gv[k];
        const p = k * 3;
        // the sheet: long in x, narrow in depth, rolling like a swell
        let X = u * 1.6 + 0.035 * Math.sin(t * fr[p] + ph[p]);
        let Y = 0.15 * Math.sin(2.1 * u + t * 0.7) + 0.07 * Math.sin(3.3 * v + 1.6 * u - t * 0.9) + 0.06 * Math.sin(t * fr[p + 1] + ph[p + 1]);
        let Z = v * 0.55 + 0.06 * Math.sin(t * fr[p + 2] + ph[p + 2]);
        // twist: the cross-section turns along the sheet's length
        const a = twist * u + 0.4 * Math.sin(t * 0.3);
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const Yt = Y * ca - Z * sa;
        Z = Y * sa + Z * ca;
        Y = Yt;
        // turn the whole sheet so one end comes towards the viewer
        const Xr = X * cy + Z * sy0;
        const Zr = -X * sy0 + Z * cy;
        X = Xr;
        const d = camZ - Zr;
        const s = focal / d;
        let sx = w / 2 + X * s;
        let sy = h / 2 - Y * s * ky;

        // cursor: push particles aside, easing back when it leaves
        let tx = 0;
        let ty = 0;
        if (pointer.on) {
          const ox = sx - pointer.x;
          const oy = sy - pointer.y;
          const dist = Math.hypot(ox, oy);
          if (dist < R && dist > 0.001) {
            const f = (1 - dist / R) ** 2 * 34;
            tx = (ox / dist) * f;
            ty = (oy / dist) * f;
          }
        }
        dx[k] += (tx - dx[k]) * 0.14;
        dy[k] += (ty - dy[k]) * 0.14;
        sx += dx[k];
        sy += dy[k];

        // depth of field: in focus at the sheet's centre, softer nearer and further away
        const blur = Math.min(BLUR_LEVELS - 1, Math.abs(d - camZ) * 7.5);
        const size = (1.8 * s) / (focal / camZ) * (1 + blur * 0.75);
        if (sx < -size || sx > w + size || sy < -size || sy > h + size) continue;
        if (zone && sx > zone.x0 && sx < zone.x1 && sy > zone.y0 && sy < zone.y1) continue;
        const near = d < camZ ? 1 : 0.75;
        ctx.globalAlpha = (red[k] ? 0.95 : 0.8) * near / (1 + blur * 0.32);
        const set = red[k] ? redSprites : sprites;
        const sz = size * 2.4;
        ctx.drawImage(set[Math.round(blur)], sx - sz / 2, sy - sz / 2, sz, sz);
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
    // A passive window listener: the band never captures pointer, wheel or touch input.
    const onMove = (e: PointerEvent) => {
      if (!visible || e.pointerType !== "mouse") return;
      const r = root.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.on = pointer.x >= 0 && pointer.x <= r.width && pointer.y >= 0 && pointer.y <= r.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const onLeave = () => {
      pointer.on = false;
    };
    document.addEventListener("pointerleave", onLeave);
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
      document.removeEventListener("pointerleave", onLeave);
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
