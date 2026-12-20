"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./ServiceParticleField.module.css";

const BLUR_LEVELS = 5;
const PROTECT_TAGS = new Set([
  "IMG", "PICTURE", "VIDEO", "CANVAS", "SVG", "BUTTON", "A", "INPUT", "TEXTAREA", "SELECT", "SUMMARY", "LABEL",
  "H1", "H2", "H3", "H4", "H5", "H6", "P", "LI", "DT", "DD", "FIGURE", "BLOCKQUOTE", "TABLE", "FORM",
]);

type Rect = { x0: number; y0: number; x1: number; y1: number };

/* Soft dot sprites from sharp to blurred (alpha mask, then tinted): foreground softness without
   a per-frame blur filter. */
function makeSprites(colour: string) {
  const out: HTMLCanvasElement[] = [];
  for (let b = 0; b < BLUR_LEVELS; b++) {
    const c = document.createElement("canvas");
    c.width = c.height = 48;
    const g = c.getContext("2d")!;
    const core = 0.34 - b * 0.06;
    const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(Math.max(0.05, core), "rgba(255,255,255,1)");
    grad.addColorStop(Math.min(1, core + 0.1 + b * 0.14), "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 48, 48);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = colour;
    g.fillRect(0, 0, 48, 48);
    out.push(c);
  }
  return out;
}

const transparent = (c: string) => c === "transparent" || /rgba?\(.*,\s*0\)$/.test(c) || c === "rgba(0, 0, 0, 0)";

/**
 * A perspective surface of small teal particles behind the whole service page, rolling in gentle
 * waves. It is fixed to the viewport (portalled to <body>, beneath <main>), so it continues as the
 * page scrolls; scrolling advances the surface and shifts its phase a little.
 *
 * Particles stay out of content: every text block, control, image, card and opaque band in <main>
 * is measured (cached, refreshed on layout changes) and becomes an exclusion zone with a soft
 * falloff, so dots only appear in margins and gaps. One canvas, one loop; it stops while the tab
 * is hidden or the visitor pauses it, and is a still composition under reduced motion.
 */
export function ServiceParticleField() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const pausedRef = useRef(false);
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target exists only on the client
    setHost(document.body);
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    kick.current();
  }, [paused]);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    const main = document.getElementById("main");
    if (!cv || !ctx || !main) return;

    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(rm.matches);

    let w = 1;
    let h = 1;
    let dpr = 1;
    let small = false;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let t = 0;
    let last = 0;
    let sprites: HTMLCanvasElement[] = [];
    let ph = new Float32Array(0);
    let fr = new Float32Array(0);
    let protectedRects: Rect[] = [];
    const pointer = { x: -9999, y: -9999, at: -1e9 };

    /* ---------- exclusion zones (document coordinates, cached) ---------- */
    const measure = () => {
      const sy = window.scrollY;
      const out: Rect[] = [];
      const all = main.querySelectorAll<HTMLElement>("*");
      for (const el of all) {
        const tag = el.tagName.toUpperCase();
        let protect = PROTECT_TAGS.has(tag);
        if (!protect) {
          for (const n of el.childNodes) {
            if (n.nodeType === 3 && n.textContent && n.textContent.trim()) {
              protect = true;
              break;
            }
          }
        }
        if (!protect && tag !== "SECTION") {
          // cards, frames and tiles: anything with its own surface or outline
          const cs = getComputedStyle(el);
          protect = !transparent(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0;
        } else if (!protect && tag === "SECTION") {
          // a band with its own opaque surface (e.g. the light projects band) stays clear entirely
          protect = !transparent(getComputedStyle(el).backgroundColor);
        }
        if (!protect) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        out.push({ x0: r.left, y0: r.top + sy, x1: r.right, y1: r.bottom + sy });
      }
      protectedRects = out;
    };
    let measureTimer = 0;
    const scheduleMeasure = (delay = 120) => {
      window.clearTimeout(measureTimer);
      measureTimer = window.setTimeout(() => {
        measure();
        requestDraw();
      }, delay);
    };

    /* ---------- particles ---------- */
    const rand = (i: number) => {
      const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const build = () => {
      cols = small ? 46 : 84;
      rows = small ? 18 : 26;
      const n = cols * rows;
      ph = new Float32Array(n * 2);
      fr = new Float32Array(n * 2);
      for (let k = 0; k < n; k++) {
        ph[k * 2] = rand(k) * Math.PI * 2;
        ph[k * 2 + 1] = rand(k + 7e3) * Math.PI * 2;
        fr[k * 2] = 0.3 + rand(k + 3e4) * 0.6;
        fr[k * 2 + 1] = 0.3 + rand(k + 6e4) * 0.6;
      }
    };
    const readColour = () => {
      const light = document.documentElement.classList.contains("light");
      sprites = makeSprites(light ? "rgb(14, 122, 134)" : "rgb(86, 204, 214)");
    };
    const resize = () => {
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      const wasSmall = small;
      small = w < 768;
      dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      if (!ph.length || wasSmall !== small) build();
      scheduleMeasure(60);
    };

    const smooth = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!sprites.length) return;
      const scroll = window.scrollY;
      const still = rm.matches;
      // scroll gently advances the surface and shifts its phase and horizon
      const sAdv = still ? 0 : scroll * 0.0016;
      const sPhase = still ? 0 : scroll * 0.0012;
      const horizon = h * (0.34 + (still ? 0 : 0.03 * Math.sin(scroll * 0.0007)));
      const roll = still ? 0 : 0.045 * Math.sin(scroll * 0.0005 + t * 0.08);
      const cr = Math.cos(roll);
      const sr = Math.sin(roll);
      const camH = 1;
      const f = (h - horizon) * 0.9;
      const zNear = 1.1;
      const zFar = 13;
      const span = zFar - zNear;
      const dz = span / rows;
      const xw = 9;

      // exclusion zones in view (viewport coordinates), with padding and a soft falloff
      const pad = small ? 12 : 18;
      const fall = small ? 22 : 36;
      const reach = pad + fall;
      const zones: Rect[] = [];
      for (const r of protectedRects) {
        const y0 = r.y0 - scroll;
        const y1 = r.y1 - scroll;
        if (y1 < -reach || y0 > h + reach) continue;
        zones.push({ x0: r.x0, y0, x1: r.x1, y1 });
      }
      const btnEl = control.current;
      const btn = btnEl?.getBoundingClientRect();
      if (btnEl && btn) {
        // the control shows only where it would not sit on content (always when focused)
        let over = false;
        for (const r of zones) {
          if (btn.right + 8 > r.x0 && btn.left - 8 < r.x1 && btn.bottom + 8 > r.y0 && btn.top - 8 < r.y1) {
            over = true;
            break;
          }
        }
        if (over !== btnEl.hasAttribute("data-covered")) btnEl.toggleAttribute("data-covered", over);
        zones.push({ x0: btn.left, y0: btn.top, x1: btn.right, y1: btn.bottom });
      }

      const rip = Math.exp(-(performance.now() - pointer.at) / 700);
      for (let j = 0; j < rows; j++) {
        // rows recycle smoothly from far to near as the surface advances
        let z = zNear + ((((j * dz - sAdv - t * 0.12) % span) + span) % span);
        z = zFar - (z - zNear);
        const depthFade = smooth((zFar - z) / 1.6) * smooth((z - zNear) / 0.5);
        if (depthFade <= 0.01) continue;
        const s = f / z;
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const X = ((i + 0.5) / cols - 0.5) * 2 * xw;
          let Y =
            0.22 * Math.sin(0.55 * X + t * 0.55 + sPhase) +
            0.16 * Math.sin(0.42 * z - t * 0.45 + sPhase * 0.6) +
            0.08 * Math.sin(0.9 * X + 0.7 * z + t * 0.3);
          if (!still) Y += 0.05 * Math.sin(t * fr[k * 2] + ph[k * 2]);
          const jx = still ? 0 : 0.04 * Math.sin(t * fr[k * 2 + 1] + ph[k * 2 + 1]);
          let sx = (X + jx) * s;
          let sy = (camH - Y) * s;
          // a slight twist of the whole surface
          const rx = sx * cr - sy * sr;
          sy = sx * sr + sy * cr;
          sx = rx + w / 2;
          sy += horizon;
          if (rip > 0.02 && !still) {
            const d = Math.hypot(sx - pointer.x, sy - pointer.y);
            if (d < 180) sy += rip * 7 * Math.exp(-(d * d) / 9000) * Math.sin(d * 0.06 - t * 6);
          }
          const near = (zFar - z) / span; // 0 far .. 1 near
          const size = 0.6 + 2.6 * near * near;
          if (sx < -size * 3 || sx > w + size * 3 || sy < -size * 3 || sy > h + size * 3) continue;

          let mask = 1;
          for (let q = 0; q < zones.length; q++) {
            const r = zones[q];
            const ox = sx < r.x0 ? r.x0 - sx : sx > r.x1 ? sx - r.x1 : 0;
            if (ox >= reach) continue;
            const oy = sy < r.y0 ? r.y0 - sy : sy > r.y1 ? sy - r.y1 : 0;
            if (oy >= reach) continue;
            const m = smooth((Math.hypot(ox, oy) - pad) / fall);
            if (m < mask) mask = m;
            if (mask <= 0) break;
          }
          if (mask <= 0.01) continue;

          const blur = Math.min(BLUR_LEVELS - 1, Math.max(0, (near - 0.62) * 11)); // softness in the foreground only
          const alpha = (0.18 + 0.62 * near) * depthFade * mask * (still ? 0.7 : 1) / (1 + blur * 0.3);
          const sz = size * (2.4 + blur * 0.9);
          ctx.globalAlpha = alpha;
          ctx.drawImage(sprites[Math.round(blur)], sx - sz / 2, sy - sz / 2, sz, sz);
        }
      }
      ctx.globalAlpha = 1;
    };

    /* ---------- loop: runs only while visible, unpaused and motion is allowed ---------- */
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      t += dt;
      draw();
      schedule();
    };
    function schedule() {
      if (raf || document.hidden || pausedRef.current || rm.matches) {
        if (!raf) last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    // when not animating, the composition still follows the page so content stays clear
    let pending = 0;
    function requestDraw() {
      if (raf || pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        draw();
      });
    }
    kick.current = () => {
      if (pausedRef.current) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        requestDraw();
      }
      schedule();
    };

    let lastScroll = 0;
    const onScroll = () => {
      requestDraw();
      // entrances run as sections arrive: refresh the cached zones once scrolling settles
      const now = performance.now();
      if (now - lastScroll > 400) scheduleMeasure(500);
      lastScroll = now;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.at = performance.now();
    };
    const onVis = () => schedule();
    const onRm = () => {
      setReduced(rm.matches);
      schedule();
      requestDraw();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    main.addEventListener("pointermove", onMove, { passive: true });
    const onToggle = () => scheduleMeasure(60); // FAQ details opening and closing
    main.addEventListener("toggle", onToggle, true);
    document.addEventListener("visibilitychange", onVis);
    rm.addEventListener("change", onRm);
    const ro = new ResizeObserver(() => scheduleMeasure(120));
    ro.observe(main);
    const mo = new MutationObserver(() => {
      readColour();
      requestDraw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.fonts?.ready.then(() => scheduleMeasure(0)).catch(() => {});
    // the page's own entrances settle in the first moments: measure again once they have
    const settle = window.setTimeout(() => scheduleMeasure(0), 1600);

    readColour();
    resize();
    measure();
    draw();
    schedule();

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      window.clearTimeout(measureTimer);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("visibilitychange", onVis);
      rm.removeEventListener("change", onRm);
      ro.disconnect();
      mo.disconnect();
      kick.current = () => {};
      sprites = [];
    };
  }, [host]);

  if (!host) return null;
  return createPortal(
    <>
      <canvas ref={canvas} className={styles.field} aria-hidden />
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
    </>,
    host,
  );
}
