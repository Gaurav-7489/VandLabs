"use client";

import Image from "next/image";

import { useEffect, useRef, useState } from "react";

type Body = {
  el: HTMLLIElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  a: number;
  ph: number;
  lift: number;
};

const MAX_SPEED = 900; // px/s
const DT_MAX = 1 / 30; // physics never takes a step longer than one 30 fps frame

/**
 * Zero gravity on fabric, in one place.
 *
 * The disciplines float weightlessly inside the panel: they drift, bounce off the edges and
 * off each other, and step aside from the pointer. Underneath them is a fabric (a sprung grid
 * drawn on a canvas) that each chip dents with its weight, like masses on a stretched sheet.
 * Drag lift: grab a chip and it lifts off the fabric (larger, tinted shadow) and the dent springs
 * back; throw it and it keeps the throw's momentum. Clicking the bare fabric sends out a ripple.
 *
 * Progressive enhancement: without JS or with reduced motion the disciplines are a plain list.
 * The simulation is frame-rate independent and pauses off-screen.
 */
export type GravityItem = { label: string; image?: string };

export function ZeroGravity({ items, className = "" }: { items: GravityItem[]; className?: string }) {
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chips = useRef<(HTMLLIElement | null)[]>([]);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- switch to the simulated layout on the client only
    setLive(true);
  }, []);

  useEffect(() => {
    const root = field.current;
    const cv = canvas.current;
    if (!live || !root || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    // fabric grid
    let cols = 0;
    let rows = 0;
    let gap = 28;
    let px: Float32Array, py: Float32Array, dx: Float32Array, dy: Float32Array, vx: Float32Array, vy: Float32Array;

    const bodies: Body[] = chips.current
      .filter((el): el is HTMLLIElement => !!el)
      .map((el, i) => ({ el, x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, a: 0, ph: i * 1.7, lift: 0 }));

    const pointer = { x: -9999, y: -9999, inside: false, vx: 0, vy: 0, t: 0 };
    let held: Body | null = null;
    let grab = { ox: 0, oy: 0, id: -1 };

    const buildFabric = () => {
      gap = W < 640 ? 24 : 30;
      cols = Math.ceil(W / gap) + 3;
      rows = Math.ceil(H / gap) + 3;
      const n = cols * rows;
      px = new Float32Array(n);
      py = new Float32Array(n);
      dx = new Float32Array(n);
      dy = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      const ox = (W - (cols - 1) * gap) / 2;
      const oy = (H - (rows - 1) * gap) / 2;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const k = r * cols + c;
          px[k] = ox + c * gap;
          py[k] = oy + r * gap;
        }
    };

    const measure = (first: boolean) => {
      const r = root.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      buildFabric();
      bodies.forEach((b, i) => {
        b.w = b.el.offsetWidth;
        b.h = b.el.offsetHeight;
        if (first) {
          // scatter on a loose lattice so nothing starts overlapping
          const perRow = Math.max(1, Math.floor(W / 260));
          const col = i % perRow;
          const row = Math.floor(i / perRow);
          const cellW = W / perRow;
          const rowsN = Math.ceil(bodies.length / perRow);
          const cellH = H / rowsN;
          b.x = col * cellW + (cellW - b.w) * (0.2 + 0.6 * ((i * 0.618) % 1));
          b.y = row * cellH + (cellH - b.h) * (0.25 + 0.5 * ((i * 0.382) % 1));
          const ang = i * 2.4;
          b.vx = Math.cos(ang) * 34;
          b.vy = Math.sin(ang) * 28;
        }
        b.x = Math.min(Math.max(0, b.x), Math.max(0, W - b.w));
        b.y = Math.min(Math.max(0, b.y), Math.max(0, H - b.h));
      });
    };
    measure(true);

    const ro = new ResizeObserver(() => measure(false));
    ro.observe(root);

    // colours follow the theme; re-read when it changes
    let stroke = "";
    let accent = "";
    const readColors = () => {
      const cs = getComputedStyle(root);
      stroke = cs.getPropertyValue("--color-line-2").trim() || "rgba(0,0,0,.25)";
      accent = cs.getPropertyValue("--color-accent").trim() || "#f63131";
    };
    readColors();
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const local = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      const now = performance.now();
      const dt = Math.max(1, now - pointer.t) / 1000;
      pointer.vx = pointer.vx * 0.6 + ((p.x - pointer.x) / dt) * 0.4;
      pointer.vy = pointer.vy * 0.6 + ((p.y - pointer.y) / dt) * 0.4;
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.t = now;
      pointer.inside = p.x >= 0 && p.y >= 0 && p.x <= W && p.y <= H && (e.pointerType === "mouse" || !!held);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.t = performance.now();
      pointer.vx = pointer.vy = 0;
      const li = (e.target as HTMLElement).closest("li");
      const b = bodies.find((x) => x.el === li);
      if (b) {
        held = b;
        grab = { ox: p.x - b.x, oy: p.y - b.y, id: e.pointerId };
        b.el.setPointerCapture?.(e.pointerId);
        b.el.classList.add("is-lifted");
        e.preventDefault();
      } else {
        // a ripple through the fabric from the press point
        for (let k = 0; k < px.length; k++) {
          const ddx = px[k] - p.x;
          const ddy = py[k] - p.y;
          const d = Math.hypot(ddx, ddy) || 1;
          const f = Math.exp(-((d - 30) ** 2) / 2600) * 260;
          vx[k] += (ddx / d) * f;
          vy[k] += (ddy / d) * f;
        }
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!held || e.pointerId !== grab.id) return;
      held.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, pointer.vx));
      held.vy = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, pointer.vy));
      held.el.classList.remove("is-lifted");
      held = null;
      if (e.pointerType !== "mouse") pointer.inside = false;
    };
    const onLeave = () => {
      if (!held) pointer.inside = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    root.addEventListener("pointerleave", onLeave);

    let visible = false;
    let raf = 0;
    let last = 0;
    let t = 0;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);

    const step = (dt: number) => {
      t += dt;
      // bodies
      for (const b of bodies) {
        if (b === held) {
          const tx = pointer.x - grab.ox;
          const ty = pointer.y - grab.oy;
          const nx = b.x + (tx - b.x) * Math.min(1, dt * 22);
          const ny = b.y + (ty - b.y) * Math.min(1, dt * 22);
          b.vx = (nx - b.x) / dt;
          b.vy = (ny - b.y) / dt;
          b.x = nx;
          b.y = ny;
          b.lift += (1 - b.lift) * Math.min(1, dt * 10);
          continue;
        }
        b.lift += (0 - b.lift) * Math.min(1, dt * 6);
        // weightless wander keeps everything gently moving
        b.vx += Math.sin(t * 0.37 + b.ph) * 14 * dt;
        b.vy += Math.cos(t * 0.29 + b.ph * 1.3) * 14 * dt;
        // the pointer pushes chips aside
        if (pointer.inside && !held) {
          const cx = b.x + b.w / 2 - pointer.x;
          const cy = b.y + b.h / 2 - pointer.y;
          const d = Math.hypot(cx, cy) || 1;
          const reach = 140 + b.w / 2;
          if (d < reach) {
            const f = (1 - d / reach) ** 2 * 1400 * dt;
            b.vx += (cx / d) * f;
            b.vy += (cy / d) * f;
          }
        }
        // gentle drag toward a calm floating speed (never fully stops)
        const sp = Math.hypot(b.vx, b.vy);
        const calm = 30;
        const k = sp > calm ? Math.pow(0.45, dt) : Math.pow(1.15, dt);
        b.vx *= k;
        b.vy *= k;
        if (sp > MAX_SPEED) {
          b.vx *= MAX_SPEED / sp;
          b.vy *= MAX_SPEED / sp;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        // walls
        if (b.x < 0) {
          b.x = 0;
          b.vx = Math.abs(b.vx) * 0.8;
        }
        if (b.y < 0) {
          b.y = 0;
          b.vy = Math.abs(b.vy) * 0.8;
        }
        if (b.x + b.w > W) {
          b.x = W - b.w;
          b.vx = -Math.abs(b.vx) * 0.8;
        }
        if (b.y + b.h > H) {
          b.y = H - b.h;
          b.vy = -Math.abs(b.vy) * 0.8;
        }
      }
      // chip-to-chip collisions (axis-aligned boxes, elastic, equal mass; a held chip is immovable)
      for (let i = 0; i < bodies.length; i++)
        for (let j = i + 1; j < bodies.length; j++) {
          const p = bodies[i];
          const q = bodies[j];
          const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x);
          const oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
          if (ox <= 0 || oy <= 0) continue;
          const pf = p === held ? 0 : q === held ? 1 : 0.5;
          const qf = 1 - pf;
          const axis = ox < oy ? "x" : "y";
          const o = axis === "x" ? ox : oy;
          const vk = axis === "x" ? "vx" : "vy";
          const s = axis === "x" ? (p.x + p.w / 2 < q.x + q.w / 2 ? -1 : 1) : p.y + p.h / 2 < q.y + q.h / 2 ? -1 : 1;
          p[axis] += s * o * pf;
          q[axis] -= s * o * qf;
          if ((p[vk] - q[vk]) * s < 0) {
            if (p === held) q[vk] = 2 * p[vk] - q[vk] * 0.9;
            else if (q === held) p[vk] = 2 * q[vk] - p[vk] * 0.9;
            else {
              // equal masses: an elastic bounce swaps the velocities along the contact axis
              const pv = p[vk];
              p[vk] = q[vk] * 0.92;
              q[vk] = pv * 0.92;
            }
          }
        }

      // fabric: each node is sprung to rest, coupled to its neighbours, and pulled into the wells
      // (softer on narrow panels, where the chips sit closer together)
      const pull = 0.42 * Math.min(1, Math.max(0.45, W / 1000));
      const K = 60;
      const D = 7;
      const C = 90;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const k = r * cols + c;
          if (r === 0 || c === 0 || r === rows - 1 || c === cols - 1) continue;
          let tx = 0;
          let ty = 0;
          for (const b of bodies) {
            const weight = 1 - b.lift * 0.85;
            const bx = b.x + b.w / 2;
            const by = b.y + b.h / 2;
            const ddx = bx - px[k];
            const ddy = by - py[k];
            const R = 70 + b.w * 0.45;
            const f = Math.exp(-(ddx * ddx + ddy * ddy) / (R * R)) * pull * weight;
            tx += ddx * f;
            ty += ddy * f;
          }
          if (pointer.inside && !held) {
            const ddx = pointer.x - px[k];
            const ddy = pointer.y - py[k];
            const f = Math.exp(-(ddx * ddx + ddy * ddy) / 5200) * 0.28;
            tx += ddx * f;
            ty += ddy * f;
          }
          const lx = dx[k - 1] + dx[k + 1] + dx[k - cols] + dx[k + cols] - 4 * dx[k];
          const ly = dy[k - 1] + dy[k + 1] + dy[k - cols] + dy[k + cols] - 4 * dy[k];
          vx[k] += ((tx - dx[k]) * K + lx * C - vx[k] * D) * dt;
          vy[k] += ((ty - dy[k]) * K + ly * C - vy[k] * D) * dt;
        }
      for (let k = 0; k < dx.length; k++) {
        dx[k] += vx[k] * dt;
        dy[k] += vy[k] * dt;
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // one path, one stroke: crossings never double up, so the mesh fades as a single group
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const k = r * cols + c;
          if (c === 0) ctx.moveTo(px[k] + dx[k], py[k] + dy[k]);
          else ctx.lineTo(px[k] + dx[k], py[k] + dy[k]);
        }
      }
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const k = r * cols + c;
          if (r === 0) ctx.moveTo(px[k] + dx[k], py[k] + dy[k]);
          else ctx.lineTo(px[k] + dx[k], py[k] + dy[k]);
        }
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.75;
      ctx.stroke();
      ctx.globalAlpha = 1;
      // the centre of each well
      ctx.fillStyle = accent;
      for (const b of bodies) {
        const s = 4 * (1 - b.lift);
        if (s > 0.3) ctx.fillRect(b.x + b.w / 2 - s / 2, b.y + b.h / 2 - s / 2, s, s);
      }
      for (const b of bodies) {
        const tilt = Math.max(-6, Math.min(6, b.vx * 0.012)) * (1 - b.lift * 0.5);
        b.a += (tilt - b.a) * 0.2;
        b.el.style.transform = `translate3d(${b.x.toFixed(2)}px,${(b.y - b.lift * 6).toFixed(2)}px,0) rotate(${b.a.toFixed(2)}deg)`;
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      let dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      while (dt > 0) {
        const s = Math.min(DT_MAX / 2, dt);
        step(s);
        dt -= s;
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      if (!document.hidden && visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [live]);

  return (
    <div ref={field} className={`orbit-field ${live ? "orbit-live" : ""} ${className}`}>
      <canvas ref={canvas} aria-hidden />
      <ul className="orbit-list" aria-label="Disciplines">
        {items.map((t, i) => (
          <li
            key={t.label}
            ref={(n) => {
              chips.current[i] = n;
            }}
            className={t.image ? "chip chip-card" : "chip"}
          >
            {t.image ? (
              <span className="chip-media">
                <Image loading="eager" src={t.image} alt="" fill sizes="(min-width: 768px) 192px, 132px" draggable={false} className="object-cover" />
              </span>
            ) : null}
            <span className="chip-row">
              <span className="label">{String(i + 1).padStart(2, "0")}</span>
              {t.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
