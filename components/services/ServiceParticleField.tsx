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

/* Styles, after the reference's variants. "waves" is the original AI Engineering field; every
   other style only changes these settings, so the field and its protections are the same. */
type FieldStyle = {
  dark: string; // particle colour on the dark theme
  light: string; // and on the light theme
  amp: number; // wave height
  chaos: number; // per-particle drift off the grid
  roll: number; // gentle sway of the whole surface
  twist: number; // the surface turns progressively with depth
  hover: "ripple" | "repel" | "none";
  lines: boolean; // neighbouring particles joined along each row
  trails: number; // bright runners leaving a fading trail across the surface
  farBlur: number; // depth of field on both sides of the focus, not only the foreground
  speed: number;
  cols: [number, number]; // [small screens, larger]
  rows: [number, number];
};
const WAVES: FieldStyle = {
  dark: "rgb(86, 204, 214)", light: "rgb(14, 122, 134)", amp: 1, chaos: 1, roll: 0.045, twist: 0,
  hover: "ripple", lines: false, trails: 0, farBlur: 0, speed: 1, cols: [46, 84], rows: [18, 26],
};
export const FIELD_STYLES = {
  // AI Engineering and Automation: rolling waves with a cursor ripple
  waves: WAVES,
  // Visual Branding: DOF + twist + chaotic + cursor hover (particles part around the pointer)
  twist: { ...WAVES, dark: "rgb(198, 192, 255)", light: "rgb(84, 72, 196)", amp: 1.15, chaos: 1.8, roll: 0.03, twist: 0.95, hover: "repel" },
  // Web Design and Development: lines + chaotic + DOF
  lines: { ...WAVES, dark: "rgb(110, 196, 255)", light: "rgb(22, 100, 170)", chaos: 1.4, lines: true, cols: [30, 56], rows: [14, 20] },
  // Custom Software: trails + chaotic + DOF
  trails: { ...WAVES, dark: "rgb(84, 220, 196)", light: "rgb(10, 118, 104)", chaos: 1.5, trails: 7 },
  // Data and Business Intelligence: DOF only, calm, focused in the middle distance
  focus: { ...WAVES, dark: "rgb(128, 172, 255)", light: "rgb(38, 82, 168)", amp: 0.75, chaos: 0.3, roll: 0.02, hover: "none", farBlur: 1, speed: 0.75, cols: [52, 96], rows: [20, 30] },
} satisfies Record<string, FieldStyle>;
export type FieldStyleName = keyof typeof FIELD_STYLES;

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
export function ServiceParticleField({ variant = "waves" }: { variant?: FieldStyleName } = {}) {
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
    let colour = "";
    const style: FieldStyle = FIELD_STYLES[variant];
    let ph = new Float32Array(0);
    let fr = new Float32Array(0);
    let pdx = new Float32Array(0); // cursor displacement (repel), eased per particle
    let pdy = new Float32Array(0);
    let protectedRects: Rect[] = [];
    const pointer = { x: -9999, y: -9999, at: -1e9 };

    /* ---------- exclusion zones (document coordinates, cached) ---------- */
    const measure = () => {
      const sy = window.scrollY;
      const out: Rect[] = [];
      const all = main.querySelectorAll<HTMLElement>("*");
      for (const el of all) {
        const tag = el.tagName.toUpperCase();
        // a scene that moves (data-calm) is kept clear as a whole
        let protect = PROTECT_TAGS.has(tag) || el.dataset.calm !== undefined;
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
      cols = small ? style.cols[0] : style.cols[1];
      rows = small ? style.rows[0] : style.rows[1];
      const n = cols * rows;
      pdx = new Float32Array(n);
      pdy = new Float32Array(n);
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
      colour = light ? style.light : style.dark;
      sprites = makeSprites(colour);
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
      const midZ = (zNear + zFar) / 2;
      const twistPhase = still ? 0 : Math.sin(t * 0.18 + scroll * 0.0004);
      const repelR = small ? 90 : 140;
      const repelOn = style.hover === "repel" && !still && pointer.x > -9000;

      /* a point of the surface on screen; k >= 0 adds that particle's own drift */
      const project = (X: number, z: number, tt: number, k: number) => {
        let Y =
          style.amp *
          (0.22 * Math.sin(0.55 * X + tt * 0.55 + sPhase) +
            0.16 * Math.sin(0.42 * z - tt * 0.45 + sPhase * 0.6) +
            0.08 * Math.sin(0.9 * X + 0.7 * z + tt * 0.3));
        let jx = 0;
        if (!still && k >= 0) {
          Y += style.chaos * 0.05 * Math.sin(tt * fr[k * 2] + ph[k * 2]);
          jx = style.chaos * 0.04 * Math.sin(tt * fr[k * 2 + 1] + ph[k * 2 + 1]);
        }
        const s = f / z;
        let sx = (X + jx) * s;
        let sy = (camH - Y) * s;
        // a slight twist of the whole surface, and with "twist" one that grows with depth
        let c = cr;
        let sn = sr;
        if (style.twist) {
          const a = roll + style.twist * ((z - midZ) / span) * twistPhase;
          c = Math.cos(a);
          sn = Math.sin(a);
        }
        const rx = sx * c - sy * sn;
        sy = sx * sn + sy * c;
        sx = rx + w / 2;
        sy += horizon;
        if (style.hover === "ripple" && rip > 0.02 && !still) {
          const d = Math.hypot(sx - pointer.x, sy - pointer.y);
          if (d < 180) sy += rip * 7 * Math.exp(-(d * d) / 9000) * Math.sin(d * 0.06 - t * 6);
        }
        return [sx, sy];
      };
      const maskAt = (sx: number, sy: number) => {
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
        return mask;
      };

      // lines: segments gathered into a few alpha buckets, each stroked once
      const BUCKETS = 4;
      const segs: number[][] = style.lines ? Array.from({ length: BUCKETS }, () => []) : [];

      for (let j = 0; j < rows; j++) {
        // rows recycle smoothly from far to near as the surface advances
        let z = zNear + ((((j * dz - sAdv - t * 0.12) % span) + span) % span);
        z = zFar - (z - zNear);
        const depthFade = smooth((zFar - z) / 1.6) * smooth((z - zNear) / 0.5);
        if (depthFade <= 0.01) continue;
        const near = (zFar - z) / span; // 0 far .. 1 near
        const size = 0.6 + 2.6 * near * near;
        let px = 0;
        let py = 0;
        let pm = 0;
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const X = ((i + 0.5) / cols - 0.5) * 2 * xw;
          let [sx, sy] = project(X, z, t, k);
          if (style.hover === "repel") {
            let tx = 0;
            let ty = 0;
            if (repelOn) {
              const ox = sx - pointer.x;
              const oy = sy - pointer.y;
              const d = Math.hypot(ox, oy);
              if (d < repelR && d > 0.001) {
                const push = (1 - d / repelR) ** 2 * 30;
                tx = (ox / d) * push;
                ty = (oy / d) * push;
              }
            }
            pdx[k] += (tx - pdx[k]) * 0.12;
            pdy[k] += (ty - pdy[k]) * 0.12;
            sx += pdx[k];
            sy += pdy[k];
          }
          const off = sx < -size * 3 || sx > w + size * 3 || sy < -size * 3 || sy > h + size * 3;
          const mask = off ? 0 : maskAt(sx, sy);

          if (style.lines) {
            if (i > 0 && pm > 0.01 && mask > 0.01) {
              const a = Math.min(pm, mask) * depthFade * (0.1 + 0.32 * near);
              const bkt = Math.min(BUCKETS - 1, Math.floor(a * BUCKETS * 2.2));
              segs[bkt].push(px, py, sx, sy);
            }
            px = sx;
            py = sy;
            pm = mask;
          }
          if (mask <= 0.01) continue;

          let blur = Math.max(0, (near - 0.62) * 11); // softness in the foreground
          if (style.farBlur) blur += style.farBlur * Math.max(0, (0.3 - near) * 9); // and far away
          blur = Math.min(BLUR_LEVELS - 1, blur);
          const alpha = (0.18 + 0.62 * near) * depthFade * mask * (still ? 0.7 : 1) / (1 + blur * 0.3);
          const sz = size * (2.4 + blur * 0.9) * (style.lines ? 0.8 : 1);
          ctx.globalAlpha = alpha;
          ctx.drawImage(sprites[Math.round(blur)], sx - sz / 2, sy - sz / 2, sz, sz);
        }
      }

      if (style.lines) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = 0.75;
        for (let b = 0; b < BUCKETS; b++) {
          const list = segs[b];
          if (!list.length) continue;
          ctx.globalAlpha = (b + 0.5) / (BUCKETS * 2.2);
          ctx.beginPath();
          for (let q = 0; q < list.length; q += 4) {
            ctx.moveTo(list[q], list[q + 1]);
            ctx.lineTo(list[q + 2], list[q + 3]);
          }
          ctx.stroke();
        }
      }

      // trails: runners gliding across the surface, each leaving a fading line behind it
      if (style.trails && !still) {
        ctx.strokeStyle = colour;
        ctx.lineCap = "round";
        for (let r = 0; r < style.trails; r++) {
          const z = zNear + 0.9 + ((r * 0.37) % 1) * (span * 0.45);
          const dir = r % 2 ? 1 : -1;
          const travel = 2 * xw + 6;
          const head = ((t * (1.1 + (r % 3) * 0.35) + r * 5.3) % travel) - travel / 2;
          const near = (zFar - z) / span;
          let lx = 0;
          let ly = 0;
          let lm = 0;
          for (let q = 0; q <= 22; q++) {
            const X = dir * (head - q * 0.2);
            if (Math.abs(X) > xw) {
              lm = 0;
              continue;
            }
            const [sx, sy] = project(X, z, t, -1);
            const m = maskAt(sx, sy);
            if (q > 0 && lm > 0.01 && m > 0.01) {
              ctx.globalAlpha = Math.min(lm, m) * (1 - q / 23) * (0.5 + 0.45 * near);
              ctx.lineWidth = 0.8 + 1.8 * near;
              ctx.beginPath();
              ctx.moveTo(lx, ly);
              ctx.lineTo(sx, sy);
              ctx.stroke();
            }
            if (q === 0 && m > 0.01) {
              const sz = (0.6 + 2.6 * near * near) * 3.4;
              ctx.globalAlpha = m * (0.55 + 0.4 * near);
              ctx.drawImage(sprites[0], sx - sz / 2, sy - sz / 2, sz, sz);
            }
            lx = sx;
            ly = sy;
            lm = m;
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    /* ---------- loop: runs only while visible, unpaused and motion is allowed ---------- */
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      t += dt * style.speed;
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
    // the push follows the cursor only while it is over the page content
    const onLeave = () => {
      if (style.hover === "repel") pointer.x = pointer.y = -9999;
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
    main.addEventListener("pointerleave", onLeave, { passive: true });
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
      main.removeEventListener("pointerleave", onLeave);
      main.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("visibilitychange", onVis);
      rm.removeEventListener("change", onRm);
      ro.disconnect();
      mo.disconnect();
      kick.current = () => {};
      sprites = [];
    };
  }, [host, variant]);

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
