"use client";

import { useEffect, useRef } from "react";
import { useInView } from "@/lib/hooks";
import { rng, sampleMark } from "@/lib/mark";
import { CITY, EARTH } from "./places";

/**
 * One drawing made of points that rebuilds itself into whatever is being explained. The same points
 * become the next subject, so moving between services, or between stages of a project, reads as one
 * thing developing rather than a set of separate illustrations.
 *
 *   mark      loose strokes resolve into the VandLabs mark        (brand identity)
 *   frames    a layout forming at three screen sizes               (websites and interfaces)
 *   modules   parts docking into one system, work passing between  (custom software)
 *   agents    requests enter a network, and leave it in order      (AI and automation)
 *   order     scattered records settling into a readable series    (data)
 *   signal    an unclear signal with a pattern in it               (process: understand)
 *   blueprint a structure drawn on construction lines              (process: design)
 *   growth    the working system extending into a network          (process: scale)
 *   city      the streets of Newark, from map data                (the welcome)
 *   earth     the turning Earth, with the studio marked in red     (the welcome)
 */
export type Shape = "mark" | "frames" | "modules" | "agents" | "order" | "signal" | "blueprint" | "growth" | "city" | "earth";
/** c: 0 text colour, 1 sapphire, 2 signal red */
type Out = { x: number; y: number; s: number; a: number; c: 0 | 1 | 2 };
type Pt = [number, number];

const TAU = Math.PI * 2;
const frac = (v: number) => v - Math.floor(v);
const hash = (n: number) => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

/** A point at fraction q along the outline of a box. */
function outline(q: number, x: number, y: number, w: number, h: number): Pt {
  let d = q * 2 * (w + h);
  if (d < w) return [x + d, y];
  d -= w;
  if (d < h) return [x + w, y + d];
  d -= h;
  if (d < w) return [x + w - d, y + h];
  return [x, y + h - (d - w)];
}

const MARK = sampleMark(1400, 19, 0.45).map(([x, y]) => [(x - 631) / 420, (y - 552) / 420] as Pt);

type Line = [number, number, number, number, number]; // x1 y1 x2 y2 colour
/* the three screens of "frames": x y w h, then the lines of content inside each */
const SCREENS = [
  [-0.98, -0.56, 1.22, 0.86],
  [0.1, -0.3, 0.56, 0.74],
  [0.74, -0.06, 0.27, 0.56],
];
/* "modules": six parts of one system */
const PARTS = [
  [-0.94, -0.5, 0.5, 0.36],
  [-0.94, 0.08, 0.5, 0.36],
  [-0.24, -0.5, 0.5, 0.94],
  [0.46, -0.5, 0.5, 0.22],
  [0.46, -0.14, 0.5, 0.22],
  [0.46, 0.22, 0.5, 0.22],
];
const WIRES: Line[] = [
  [-0.44, -0.32, -0.24, -0.32, 0],
  [-0.44, 0.26, -0.24, 0.26, 0],
  [0.26, -0.39, 0.46, -0.39, 0],
  [0.26, -0.03, 0.46, -0.03, 1],
  [0.26, 0.33, 0.46, 0.33, 0],
];
/* "agents": entry points, two layers, one ordered way out */
const LAYERS: Pt[][] = [
  [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((y, i) => [-0.98 + (i % 2) * 0.06, y] as Pt),
  [-0.42, -0.14, 0.14, 0.42].map((y) => [-0.42, y] as Pt),
  [-0.28, 0, 0.28].map((y) => [0.06, y] as Pt),
  [[0.44, 0]],
];
const NET: Line[] = [];
LAYERS.slice(0, -1).forEach((layer, l) => layer.forEach((p) => LAYERS[l + 1].forEach((q) => NET.push([p[0], p[1], q[0], q[1], 0]))));
const NET_NODES = LAYERS.flat();
/* "growth": the six parts of the system as nodes, and what grows from them */
const CORE: Pt[] = [[-0.26, -0.2], [0.04, -0.3], [0.3, -0.12], [0.24, 0.2], [-0.06, 0.28], [-0.32, 0.1]];
const GROWN: Pt[] = [...CORE, [0, 0]];
const GROWTH: Line[] = CORE.map((p, i) => [p[0], p[1], CORE[(i + 1) % 6][0], CORE[(i + 1) % 6][1], 1] as Line).concat(CORE.map((p) => [0, 0, p[0], p[1], 1] as Line));
{
  const r = rng(5);
  for (let i = 0; i < 26; i++) {
    const from = GROWN[i < 12 ? i % 6 : 7 + ((i * 5) % 12)];
    const out = Math.atan2(from[1], from[0] || 0.001) + (r() - 0.5) * 1.5;
    const len = 0.2 + r() * 0.2;
    const to: Pt = [Math.max(-1.02, Math.min(1.02, from[0] + Math.cos(out) * len * 1.3)), Math.max(-0.6, Math.min(0.6, from[1] + Math.sin(out) * len))];
    GROWTH.push([from[0], from[1], to[0], to[1], 0]);
    GROWN.push(to);
  }
}

type Draw = (i: number, n: number, t: number, o: Out) => void;
const SHAPES: Record<Exclude<Shape, "city" | "earth">, Draw> & Partial<Record<Shape, Draw>> = {
  mark(i, n, t, o) {
    const m = MARK[i % MARK.length];
    // a few strays keep circling, as if one more stroke were being tried
    if (i % 17 === 0) {
      const a = t * 0.22 + hash(i) * TAU;
      o.x = Math.cos(a) * (0.86 + 0.1 * hash(i + 1));
      o.y = Math.sin(a) * (0.52 + 0.08 * hash(i + 2));
      o.s = 1; o.a = 0.45; o.c = 1;
      return;
    }
    o.x = m[0]; o.y = m[1];
    o.s = 1.35; o.a = 0.6 + 0.4 * hash(i + 3); o.c = i % 31 === 0 ? 2 : 0;
  },

  frames(i, n, t, o) {
    const k = i % 20 < 11 ? 0 : i % 20 < 16 ? 1 : 2;
    const [x, y, w, h] = SCREENS[k];
    const q = hash(i + 0.31);
    // which part of the page this point draws, and when in the cycle that part is laid down
    const part = Math.floor(hash(i + 0.77) * 8);
    const u = hash(i + 0.13), v = hash(i + 0.57);
    const pad = w * 0.08;
    const cyc = frac(t / 9 - k * 0.05);
    const shown = ease((cyc - part * 0.055) / 0.09) * (1 - ease((cyc - 0.93) / 0.06));
    o.c = 0; o.s = 1.1;
    if (part < 2) [o.x, o.y] = outline(q, x, y, w, h);
    else if (part === 2) { o.x = x + w * q; o.y = y + h * 0.09; }
    else if (part === 3) { o.x = x + pad + u * w * 0.46; o.y = y + h * (0.2 + Math.floor(v * 2) * 0.09) + (v % 0.5) * h * 0.09; o.s = 1.4; }
    else if (part < 6) { o.x = x + w * (k === 2 ? 0.08 + u * 0.84 : 0.58 + u * 0.34); o.y = y + h * (k === 2 ? 0.42 + v * 0.2 : 0.2 + v * 0.3); o.c = 1; }
    else if (part === 6) { o.x = x + pad + u * w * 0.24; o.y = y + h * (0.43 + v * 0.05); o.c = 2; }
    else {
      const cols = k === 0 ? 3 : k === 1 ? 2 : 1;
      const col = Math.floor(u * cols);
      const cw = (w - pad * 2 - (cols - 1) * 0.03) / cols;
      const [bx, by] = outline(q, x + pad + col * (cw + 0.03), y + h * 0.68, cw, h * 0.22);
      o.x = bx; o.y = by;
    }
    o.a = part < 2 ? 0.8 : 0.9 * shown;
    if (part >= 2) o.y += (1 - shown) * 0.05;
  },

  modules(i, n, t, o) {
    if (i % 12 === 0) {
      // work passing along the wires
      const j = i / 12;
      const [x1, y1, x2] = WIRES[j % WIRES.length];
      const p = frac(t * 0.45 + hash(j) * 4);
      o.x = x1 - 0.24 + (x2 - x1 + 0.48) * p; o.y = y1;
      o.s = 1.9; o.a = Math.sin(p * Math.PI); o.c = 1;
      return;
    }
    const k = i % PARTS.length;
    const [x, y, w, h] = PARTS[k];
    // each part undocks a little in turn and slots back
    const f = frac(t / 7 - k * 0.14);
    const off = Math.sin(ease(f / 0.16) * Math.PI) * 0.045 * (x > 0.3 ? 1 : x < -0.5 ? -1 : 0);
    const lift = x > -0.5 && x < 0.3 ? 0 : off;
    const kind = hash(i + 0.4);
    if (kind < 0.62) {
      [o.x, o.y] = outline(hash(i + 0.9), x, y, w, h);
      o.a = 0.85; o.s = 1.15;
    } else {
      const row = Math.floor(hash(i + 0.2) * Math.max(2, Math.round(h * 9)));
      const fill = 0.35 + 0.5 * hash(row + k * 7);
      o.x = x + 0.05 + hash(i + 0.6) * (w - 0.1) * fill;
      o.y = y + 0.07 + row * 0.095;
      o.a = o.y > y + h - 0.03 ? 0 : 0.55; o.s = 1;
    }
    o.x += lift;
    o.c = k === 2 ? 1 : 0;
  },

  agents(i, n, t, o) {
    if (i < NET_NODES.length * 14) {
      const nd = NET_NODES[i % NET_NODES.length];
      const j = Math.floor(i / NET_NODES.length);
      const ring = j < 5 ? 0.014 : 0.03;
      const a = j * 2.4 + t * 0.3;
      const wave = Math.exp(-Math.pow((nd[0] + 1.1 - frac(t * 0.3) * 2.2) * 4, 2));
      o.x = nd[0] + Math.cos(a) * ring; o.y = nd[1] + Math.sin(a) * ring;
      o.s = 1.2 + wave; o.a = 0.6 + 0.4 * wave; o.c = nd[0] === 0.44 ? 2 : wave > 0.4 ? 1 : 0;
      return;
    }
    if (i % 5 < 3) {
      // enquiries finding their way through
      const [x1, y1, x2, y2] = NET[i % NET.length];
      const p = frac(t * (0.18 + 0.1 * hash(i)) + hash(i + 0.5) * 9);
      o.x = x1 + (x2 - x1) * p; o.y = y1 + (y2 - y1) * p;
      o.s = 1; o.a = 0.7 * Math.sin(p * Math.PI); o.c = hash(i + 0.8) > 0.5 ? 1 : 0;
      return;
    }
    // and leaving as an orderly sequence
    const step = i % 4;
    const p = frac(t * 0.12 + step / 4);
    const [bx, by] = outline(hash(i + 0.67), -0.05, -0.05, 0.1, 0.1);
    o.x = 0.52 + p * 0.5 + bx; o.y = by;
    o.s = 1.1; o.a = Math.sin(p * Math.PI) * 0.95; o.c = 0;
  },

  order(i, n, t, o) {
    const cols = 44;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const u = col / (cols - 1);
    // left: records as they arrive; right: the same records in columns
    const settled = ease((u - 0.16 - 0.03 * Math.sin(t * 0.5)) / 0.4);
    const h = 0.34 + 0.3 * Math.sin(u * 5.2 - 0.6 + t * 0.1) + 0.24 * u;
    const rows = Math.ceil(n / cols);
    const gx = -1 + u * 2;
    const gy = 0.52 - (row / rows) * 1.05 * Math.max(0.12, h);
    const wx = gx + (hash(i) - 0.5) * 0.24 + 0.03 * Math.sin(t * 0.6 + i);
    const wy = (hash(i + 0.5) - 0.5) * 1.05 + 0.04 * Math.sin(t * 0.8 + i * 1.3);
    o.x = wx + (gx - wx) * settled; o.y = wy + (gy - wy) * settled;
    o.s = 1.15 + 0.25 * settled;
    o.a = 0.42 + 0.5 * settled;
    o.c = row >= rows - 1 && settled > 0.6 ? 2 : settled > 0.75 && row >= rows - 4 ? 1 : 0;
  },

  signal(i, n, t, o) {
    const u = hash(i);
    const x = -1 + u * 2;
    const env = Math.exp(-x * x * 2.2);
    if (i % 5 < 2) {
      // the pattern
      o.x = x;
      o.y = env * 0.36 * Math.sin(x * 11 - t * 1.4) * Math.cos(x * 3 + t * 0.4);
      o.s = 1.3; o.a = 0.35 + 0.65 * env; o.c = i % 5 === 0 ? 1 : 0;
    } else {
      // the noise it is found in
      o.x = x + 0.04 * Math.sin(t * 0.5 + i);
      o.y = (hash(i + 0.4) - 0.5) * 1.15 + 0.03 * Math.cos(t * 0.6 + i * 2);
      o.s = 0.9; o.a = 0.34; o.c = 0;
    }
  },

  blueprint(i, n, t, o) {
    const q = hash(i + 0.3);
    const kind = i % 10;
    const grid = 9;
    if (kind < 3) {
      // construction lines
      const line = Math.floor(hash(i) * grid);
      const at = -0.94 + (1.88 * line) / (grid - 1);
      if (kind === 0) { o.x = -1 + q * 2; o.y = (-0.5 + (line % 6) * 0.2); } else { o.x = at; o.y = -0.6 + q * 1.2; }
      o.s = 0.75; o.a = 0.3; o.c = 1;
      return;
    }
    const boxes = [[-0.705, -0.5, 0.47, 0.4], [-0.705, 0.1, 0.47, 0.4], [-0.235, -0.3, 0.47, 0.6], [0.47, -0.5, 0.235, 0.4], [0.47, 0.1, 0.235, 0.4]];
    const [x, y, w, h] = boxes[kind % 5];
    [o.x, o.y] = outline(q, x, y, w, h);
    o.s = 1.25;
    // the pen goes round each outline
    const pen = frac(t * 0.13 + (kind % 5) * 0.2);
    const near = Math.exp(-Math.pow(frac(q - pen + 0.5) - 0.5, 2) * 260);
    o.a = 0.72 + 0.28 * near; o.s += near * 0.9; o.c = near > 0.4 ? 2 : 0;
  },

  growth(i, n, t, o) {
    const heads = GROWN.length;
    if (i < heads * 9) {
      const nd = GROWN[i % heads];
      const j = Math.floor(i / heads);
      const core = i % heads < 7;
      const r = (core ? 0.03 : 0.014) * Math.sqrt(j / 9);
      const a = j * 2.4 + t * 0.2;
      o.x = nd[0] + Math.cos(a) * r; o.y = nd[1] + Math.sin(a) * r;
      o.s = core ? 1.7 : 1.3; o.a = 0.9; o.c = i % heads === 6 ? 2 : core ? 1 : 0;
      return;
    }
    const [x1, y1, x2, y2] = GROWTH[i % GROWTH.length];
    const p = frac(t * (0.08 + 0.1 * hash(i)) + hash(i + 0.5) * 9);
    o.x = x1 + (x2 - x1) * p; o.y = y1 + (y2 - y1) * p;
    o.s = 1; o.a = 0.15 + 0.65 * Math.sin(p * Math.PI); o.c = hash(i + 0.9) > 0.6 ? 1 : 0;
  },
};

SHAPES.city = (i, n, t, o) => {
  const p = CITY[Math.floor((i * CITY.length) / n)];
  o.x = p.x; o.y = p.y;
  // light travels out along the streets
  const w = Math.exp(-Math.pow((Math.hypot(p.x, p.y) - frac(t * 0.22) * 1.5) * 6, 2));
  o.s = 1.05 + w * 0.9; o.a = Math.min(1, p.a * 0.85 + w * 0.3); o.c = p.c;
};

SHAPES.earth = (i, n, t, o) => {
  const p = EARTH[Math.floor((i * EARTH.length) / n)];
  const studio = i % 90 === 0;
  const lat = studio ? 0.692 + 0.02 * Math.sin(i) : p.lat;
  const lon = (studio ? -1.322 + 0.02 * Math.cos(i) : p.lon) + 1.1 + Math.sin(t * 0.3) * 0.5;
  const z = Math.cos(lat) * Math.cos(lon);
  const y = Math.sin(lat);
  const tilt = 0.35;
  o.x = Math.cos(lat) * Math.sin(lon) * 0.62;
  o.y = -(y * Math.cos(tilt) - z * Math.sin(tilt)) * 0.62;
  const front = y * Math.sin(tilt) + z * Math.cos(tilt) > 0;
  o.a = studio ? (front ? 1 : 0) : front ? (p.land ? 1 : 0.34) : 0.07;
  o.s = studio ? 2 : p.land && front ? 1.5 : 0.8;
  o.c = studio ? 2 : p.land ? 0 : 1;
};

const LINES: Partial<Record<Shape, Line[]>> = { modules: WIRES, agents: NET, growth: GROWTH };

export function MorphField({ shape, label, className = "", dense = false }: { shape: Shape; label: string; className?: string; dense?: boolean }) {
  const [box, near] = useInView<HTMLDivElement>("80px");
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef(shape);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    want.current = shape;
    wake.current();
  }, [shape]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!near || !el || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const modest = !dense && (navigator.hardwareConcurrency ?? 8) <= 4;
    let W = 0, H = 0, n = 0, unit = 1;
    let colours = ["#fff", "#7fa8ff", "#f63131"];
    let x = new Float32Array(0), y = x, vx = x, vy = x, a = x, s = x, at = x;
    let c = new Uint8Array(0);
    let follow: Shape[] = [];
    const o: Out = { x: 0, y: 0, s: 1, a: 1, c: 0 };
    const weight: Partial<Record<Shape, number>> = {};
    let current = want.current;

    const setup = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      unit = Math.min(W / 2.16, H / 1.32);
      const next = dense ? (W < 520 ? 1000 : 2800) : W < 520 ? 620 : modest ? 1000 : W > 700 ? 2100 : 1300;
      const cs = getComputedStyle(el);
      const light = document.documentElement.classList.contains("light");
      colours = [cs.color, light ? "#2b5fdc" : "#7fa8ff", cs.getPropertyValue("--color-signal").trim() || "#f63131"];
      if (next !== n) {
        n = next;
        [x, y, vx, vy, a, s, at] = Array.from({ length: 7 }, () => new Float32Array(n));
        c = new Uint8Array(n);
        follow = new Array(n).fill(current);
        for (let i = 0; i < n; i++) {
          x[i] = (hash(i + 0.1) - 0.5) * 2.4;
          y[i] = (hash(i + 0.2) - 0.5) * 1.5;
        }
      }
    };
    setup();

    const pointer = { x: 99, y: 99 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      pointer.x = (e.clientX - r.left - r.width / 2) / unit;
      pointer.y = (e.clientY - r.top - r.height / 2) / unit;
    };

    let raf = 0;
    let last = performance.now();
    const draw = (now: number) => {
      if (!reduced) raf = requestAnimationFrame(draw);
      if (modest && !reduced && now - last < 30) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = reduced ? 4 : now / 1000;
      if (want.current !== current) {
        current = want.current;
        for (let i = 0; i < n; i++) at[i] = now / 1000 + hash(i + 3.3) * 0.35;
      }
      const damp = Math.exp(-dt * 10);
      ctx.clearRect(0, 0, W, H);

      for (const k of Object.keys(LINES) as Shape[]) {
        const w = (weight[k] ?? 0) + ((k === current ? 1 : 0) - (weight[k] ?? 0)) * (reduced ? 1 : 1 - Math.exp(-dt * (k === current ? 2 : 7)));
        weight[k] = w;
        if (w < 0.02) continue;
        ctx.lineWidth = 1;
        for (const [x1, y1, x2, y2, col] of LINES[k]!) {
          ctx.globalAlpha = w * (col ? 0.42 : 0.17);
          ctx.strokeStyle = colours[col];
          ctx.beginPath();
          ctx.moveTo(W / 2 + x1 * unit, H / 2 + y1 * unit);
          ctx.lineTo(W / 2 + (x1 + (x2 - x1) * w) * unit, H / 2 + (y1 + (y2 - y1) * w) * unit);
          ctx.stroke();
        }
      }

      const size = W < 520 ? 1.55 : W > 700 ? 2.25 : 1.95;
      for (let i = 0; i < n; i++) {
        if (follow[i] !== current && (reduced || now / 1000 >= at[i])) follow[i] = current;
        SHAPES[follow[i]]!(i, n, t, o);
        const dx = x[i] - pointer.x, dy = y[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (reduced || Math.abs(o.x - x[i]) + Math.abs(o.y - y[i]) > 3) { x[i] = o.x; y[i] = o.y; }
        else {
          // points give way to the cursor and close again behind it
          const push = d2 < 0.05 ? (1 - d2 / 0.05) * 3.4 : 0;
          const d = Math.sqrt(d2) || 1;
          vx[i] = (vx[i] + ((o.x - x[i]) * 60 + (dx / d) * push) * dt) * damp;
          vy[i] = (vy[i] + ((o.y - y[i]) * 60 + (dy / d) * push) * dt) * damp;
          x[i] += vx[i] * dt;
          y[i] += vy[i] * dt;
        }
        const e = reduced ? 1 : 1 - Math.exp(-dt * 7);
        a[i] += (o.a - a[i]) * e;
        s[i] += (o.s - s[i]) * e;
        c[i] = o.c;
      }
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = colours[k];
        for (let i = 0; i < n; i++) {
          if (c[i] !== k || a[i] < 0.02) continue;
          const r = s[i] * size;
          ctx.globalAlpha = Math.min(1, a[i]);
          ctx.fillRect(W / 2 + x[i] * unit - r / 2, H / 2 + y[i] * unit - r / 2, r, r);
        }
      }
      ctx.globalAlpha = 1;
    };
    const kick = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(draw);
    };
    wake.current = reduced ? kick : () => {};
    kick();

    const ro = new ResizeObserver(() => { setup(); if (reduced) kick(); });
    ro.observe(el);
    const themeWatch = new MutationObserver(() => { setup(); if (reduced) kick(); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      wake.current = () => {};
      ro.disconnect();
      themeWatch.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [near, dense]);

  return (
    <div ref={box} data-flat className={`relative ${className}`} role="img" aria-label={label}>
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
    </div>
  );
}
