"use client";

import { useEffect, useRef } from "react";
import { scene, type Palette, type Shape, type SceneTarget } from "@/lib/scene";

/**
 * VandLabs connection field: two independent identities that discover each other, converge
 * into one connected network, briefly trace the V/L geometry of the mark, and then keep living.
 *
 * Lightweight by design: one SVG, a handful of paths, and a few dozen small circles updated in
 * a single requestAnimationFrame loop. No WebGL, no blur filters, no React re-renders per frame.
 */

/** One full brand story, in seconds. Each cycle slightly varies the bend of the links. */
const CYCLE = 28;
const NODES = 6;
const PARTICLES = 40;
/** Candidate links between nodes. Each variant switches them on individually. */
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [1, 4],
  [3, 4],
  [4, 5],
  [2, 5],
  [0, 3],
  [2, 4],
];

const BLUE = "#6aa8ff";
const CYAN = "#8fdcff";
const CORAL = "#ff8a66";
const LINK = "#c4d8ff";

/** The VANDLABS wordmark, set as in the site header: Geist, tracked 0.34em. */
const WORDMARK = "VANDLABS";
const TRACKING = 0.34;
const INK = "#06070a";

type NodeSpec = { base: [number, number]; to?: [number, number]; on?: boolean };
type Variant = {
  nodes: NodeSpec[];
  /** Weight per EDGES entry (0..1). */
  edges: number[];
  /** How strongly the links carry particles (0..1). */
  flow: number;
  /** How strongly particles gather into a structured composition (0..1). */
  gather: number;
  /** Signature visibility (0..1). */
  sig: number;
  /** 1 = the signature stays drawn; 0 = it appears once per cycle. */
  sigHold: number;
  sigScale: number;
  /** How far the nodes move towards `to` as the connection forms (0..1). */
  approach: number;
  /** 1 = the connection stays fully formed; 0 = it follows the cycle. */
  hold: number;
  alpha: number;
};

const off: NodeSpec = { base: [0.5, 0.5] };
const offNodes = (from: number) => Array.from({ length: NODES - from }, () => off);
const none = () => [0, 0, 0, 0, 0, 0, 0, 0];

/** Five chapters of one story. Pages choose one with data-scene="<shape>". */
const VARIANTS: Record<Shape, Variant> = {
  // Home / Studio: two independent points, a link forms, the mark is traced.
  connect: {
    nodes: [{ base: [0.3, 0.46], on: true }, { base: [0.7, 0.56], on: true }, ...offNodes(2)],
    edges: [1, ...none().slice(1)],
    flow: 1,
    gather: 0,
    sig: 1,
    sigHold: 1,
    sigScale: 1,
    approach: 0,
    hold: 0,
    alpha: 1,
  },
  // Automotive Intelligence: connected nodes and structured pathways, no signature.
  network: {
    nodes: [
      { base: [0.2, 0.3], on: true },
      { base: [0.42, 0.36], on: true },
      { base: [0.6, 0.3], on: true },
      { base: [0.3, 0.66], on: true },
      { base: [0.52, 0.62], on: true },
      { base: [0.78, 0.64], on: true },
    ],
    edges: [1, 1, 1, 1, 1, 1, 1, 1],
    flow: 1,
    gather: 0,
    sig: 0,
    sigHold: 0,
    sigScale: 1,
    approach: 0,
    hold: 0,
    alpha: 0.85,
  },
  // Work / Projects: separate particles gather into a structured composition.
  compose: {
    nodes: offNodes(0),
    edges: none(),
    flow: 0,
    gather: 1,
    sig: 0,
    sigHold: 0,
    sigScale: 1,
    approach: 0,
    hold: 0,
    alpha: 0.9,
  },
  // Contact: two points drift towards each other at the edges, kept dim behind the form.
  approach: {
    nodes: [
      { base: [0.1, 0.5], to: [0.34, 0.5], on: true },
      { base: [0.9, 0.5], to: [0.66, 0.5], on: true },
      ...offNodes(2),
    ],
    edges: [1, ...none().slice(1)],
    flow: 1,
    gather: 0,
    sig: 0,
    sigHold: 0,
    sigScale: 1,
    approach: 1,
    hold: 0,
    alpha: 0.5,
  },
  // Intro / signature moment: the connection held as the mark.
  signature: {
    nodes: [{ base: [0.38, 0.5], on: true }, { base: [0.62, 0.5], on: true }, ...offNodes(2)],
    edges: [1, ...none().slice(1)],
    flow: 1,
    gather: 0,
    sig: 1,
    sigHold: 1,
    sigScale: 1.25,
    approach: 0,
    hold: 1,
    alpha: 1,
  },
};

/** Numeric state, eased towards the current target every frame. */
type Snap = {
  bx: number[];
  by: number[];
  tx: number[];
  ty: number[];
  on: number[];
  ew: number[];
  flow: number;
  gather: number;
  sig: number;
  sigHold: number;
  sigScale: number;
  scale: number;
  approach: number;
  hold: number;
  alpha: number;
  dx: number;
  dy: number;
  /** Vertical offset used on narrow screens, so the composition sits above the text. */
  dyN: number;
};

function toTarget(t: Required<SceneTarget>): Snap {
  const v = VARIANTS[t.shape] ?? VARIANTS.connect;
  return {
    bx: v.nodes.map((n) => n.base[0]),
    by: v.nodes.map((n) => n.base[1]),
    tx: v.nodes.map((n) => (n.to ?? n.base)[0]),
    ty: v.nodes.map((n) => (n.to ?? n.base)[1]),
    on: v.nodes.map((n) => (n.on ? 1 : 0)),
    ew: EDGES.map((_, e) => v.edges[e] ?? 0),
    flow: v.flow,
    gather: v.gather,
    sig: v.sig,
    sigHold: v.sigHold,
    sigScale: v.sigScale,
    scale: t.scale,
    approach: v.approach,
    hold: v.hold,
    alpha: v.alpha * t.alpha,
    // Scene offsets: x/y are in the old world units; keep them as small fractions of the screen.
    dx: (t.x || 0) * 0.02,
    dy: -(t.y || 0) * 0.04,
    // On narrow screens the text sits low, so the composition lifts above it (my = narrow offset).
    dyN: Number.isNaN(t.my) ? -0.14 : -t.my * 0.04,
  };
}

const ease = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function easeArr(a: number[], b: number[], k: number) {
  for (let i = 0; i < a.length; i++) a[i] = ease(a[i], b[i], k);
}

function colorOf(i: number, palette: Palette): string {
  switch (palette) {
    case "studio":
      return i % 3 === 1 ? BLUE : CORAL;
    case "intel":
      return i % 2 ? CYAN : BLUE;
    case "split":
      return i % 2 ? CORAL : BLUE;
    default:
      return i % 2 ? CORAL : BLUE;
  }
}

type Tier = { density: number; edges: number };

/** Chooses the particle density and link count for this device. Mobile and weak devices get less. */
function tierOf(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const w = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (w < 768 || (coarse && w < 1024)) return { density: 0.35, edges: 4 };
  if (w < 1200 || cores <= 4 || mem <= 4) return { density: 0.6, edges: 6 };
  return { density: 1, edges: 8 };
}

type Particle = {
  anchor: number;
  phase: number;
  spd: number;
  r: number;
  edge: number;
  u0: number;
  es: number;
  gx: number;
  gy: number;
  delay: number;
  size: number;
  pulse: boolean;
  el: SVGCircleElement;
};

export function Connection() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ns = "http://www.w3.org/2000/svg";
    const make = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element) => {
      const e = document.createElementNS(ns, tag) as SVGElementTagNameMap[K];
      for (const k in attrs) e.setAttribute(k, String(attrs[k]));
      parent.appendChild(e);
      return e;
    };

    // ----- build the scene once; per-frame work only updates attributes -----
    const defs = make("defs", {}, svg);
    const grad = (id: string, color: string) => {
      const g = make("radialGradient", { id, cx: "50%", cy: "50%", r: "50%" }, defs);
      make("stop", { offset: "0", "stop-color": color, "stop-opacity": "0.7" }, g);
      make("stop", { offset: "1", "stop-color": color, "stop-opacity": "0" }, g);
    };
    grad("vl-halo-blue", BLUE);
    grad("vl-halo-coral", CORAL);

    const links = make("g", { fill: "none", "stroke-linecap": "round" }, svg);
    const glowEls = EDGES.map(() => make("path", { stroke: LINK, "stroke-width": 5, "stroke-opacity": 0 }, links));
    const linkEls = EDGES.map(() => make("path", { stroke: LINK, "stroke-width": 1.3, "stroke-opacity": 0 }, links));
    const halos = Array.from({ length: NODES }, () => make("circle", { r: 34, fill: "url(#vl-halo-blue)", opacity: 0 }, svg));
    const nodes = Array.from({ length: NODES }, () => make("circle", { r: 3.2, fill: BLUE, opacity: 0 }, svg));

    // The VANDLABS wordmark: brushed silver, with a restrained sheen during convergence.
    // Its knockout outline lets links pass behind the letters instead of across them.
    const silver = make("linearGradient", { id: "vl-silver", x1: "0", y1: "0", x2: "0.4", y2: "1" }, defs);
    make("stop", { offset: "0", "stop-color": "#ffffff" }, silver);
    make("stop", { offset: "0.38", "stop-color": "#c9ced6" }, silver);
    make("stop", { offset: "0.56", "stop-color": "#fbfaf6" }, silver);
    make("stop", { offset: "0.8", "stop-color": "#9aa1ab" }, silver);
    make("stop", { offset: "1", "stop-color": "#e8e6e1" }, silver);
    const brush = make("pattern", { id: "vl-brush", width: 1, height: 2, patternUnits: "userSpaceOnUse" }, defs);
    make("rect", { width: 1, height: 1, fill: "#000", "fill-opacity": 0.14 }, brush);
    const sheen = make("linearGradient", { id: "vl-sheen", gradientUnits: "userSpaceOnUse", x1: 0, y1: 0, x2: 0, y2: 0 }, defs);
    make("stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": 0 }, sheen);
    make("stop", { offset: "0.5", "stop-color": "#ffffff", "stop-opacity": 1 }, sheen);
    make("stop", { offset: "1", "stop-color": "#ffffff", "stop-opacity": 0 }, sheen);

    const wm = make("g", { opacity: 0, "aria-hidden": "true" }, svg);
    const textAttrs = {
      "text-anchor": "middle",
      "dominant-baseline": "central",
      "font-family": "var(--font-display), ui-sans-serif, system-ui, sans-serif",
      "font-weight": 400,
    };
    const reflect = make("linearGradient", { id: "vl-reflect", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    make("stop", { offset: "0", "stop-color": "#e9e7e1", "stop-opacity": 0.5 }, reflect);
    make("stop", { offset: "1", "stop-color": "#e9e7e1", "stop-opacity": 0 }, reflect);
    const wmRefl = make("text", { ...textAttrs, fill: "url(#vl-reflect)", opacity: 0 }, wm);
    const wmBody = make("text", { ...textAttrs, fill: "url(#vl-silver)", stroke: INK, "paint-order": "stroke", "stroke-linejoin": "round" }, wm);
    const wmBrush = make("text", { ...textAttrs, fill: "url(#vl-brush)" }, wm);
    const wmSheen = make("text", { ...textAttrs, fill: "url(#vl-sheen)", opacity: 0 }, wm);
    [wmRefl, wmBody, wmBrush, wmSheen].forEach((t) => (t.textContent = WORDMARK));

    const rings = [0, 1].map(() => make("circle", { r: 0, fill: "none", stroke: CORAL, "stroke-width": 1, opacity: 0 }, svg));

    const particles: Particle[] = Array.from({ length: PARTICLES }, (_, i) => {
      const el = make("circle", { r: 1, fill: BLUE, opacity: 0 }, svg);
      return {
        anchor: i % 2,
        phase: Math.random() * Math.PI * 2,
        spd: 0.05 + Math.random() * 0.08,
        r: 0.02 + Math.random() * 0.05,
        edge: i % 4 === 0 ? 0 : i % EDGES.length,
        u0: Math.random(),
        es: 0.03 + Math.random() * 0.05,
        gx: 0.28 + (i % 8) * 0.058,
        gy: 0.34 + Math.floor(i / 8) * 0.07,
        delay: Math.random() * 0.4,
        size: 0.6 + Math.random() * 1.2,
        pulse: i < 2,
        el,
      };
    });

    svg.appendChild(wm);

    // ----- state -----
    let W = window.innerWidth;
    let H = window.innerHeight;
    let palette: Palette = scene.get().palette;
    let tier = tierOf();
    let density = tier.density;
    let visible = Math.round(PARTICLES * density);
    const edgeMask = EDGES.map((_, e) => (e < tier.edges ? 1 : 0));
    const target = toTarget({ ...scene.get() });
    // Start from the target so the first frame does not sweep in from the default.
    const s: Snap = JSON.parse(JSON.stringify(target));
    let t = 0;
    let raf = 0;
    let last = 0;
    let lastPulse = -Infinity;
    let pulseAt = -Infinity;
    let tgt = target;
    const frameTimes: number[] = [];
    let wmSize = 0;

    const NX = new Array<number>(NODES).fill(0);
    const NY = new Array<number>(NODES).fill(0);
    const QX = new Array<number>(EDGES.length).fill(0);
    const QY = new Array<number>(EDGES.length).fill(0);
    const EV = new Array<number>(EDGES.length).fill(0);

    const applyPalette = () => {
      nodes.forEach((n, i) => n.setAttribute("fill", colorOf(i, palette)));
      halos.forEach((h, i) => h.setAttribute("fill", colorOf(i, palette) === CORAL ? "url(#vl-halo-coral)" : "url(#vl-halo-blue)"));
      particles.forEach((p) => p.el.setAttribute("fill", colorOf(p.anchor, palette)));
    };
    const applyVisible = () => {
      particles.forEach((p, i) => p.el.setAttribute("display", i < visible ? "inline" : "none"));
    };
    applyPalette();
    applyVisible();

    /** Reduced motion: one still frame of the current chapter, with the connection fully formed. */
    function still() {
      Object.assign(s, JSON.parse(JSON.stringify(tgt)));
      s.hold = 1;
      draw(0.7 * CYCLE, performance.now());
    }

    const onScene = (st: Required<SceneTarget>) => {
      tgt = toTarget(st);
      if (st.palette !== palette) {
        palette = st.palette;
        applyPalette();
      }
      if (reduced) still();
    };
    const unsubscribe = scene.subscribe(onScene);

    /** Contact interaction: a single, gentle ripple from the second point. Rate-limited. */
    const onPulse = () => {
      if (reduced) return;
      const now = performance.now();
      if (now - lastPulse < 2500) return;
      lastPulse = now;
      pulseAt = now;
    };
    window.addEventListener("vl:pulse", onPulse);

    const reflow = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const nt = tierOf();
      if (nt.density !== tier.density || nt.edges !== tier.edges) {
        tier = nt;
        density = nt.density;
        visible = Math.round(PARTICLES * density);
        applyVisible();
      }
    };
    reflow();

    // ----- one frame -----
    /** Draws the state at story time `tt`. Pure attribute writes; no allocation beyond small strings. */
    const draw = (tt: number, now: number) => {
      const minDim = Math.min(W, H);
      const dyUse = W < 768 ? s.dyN : s.dy;
      const dxUse = W < 768 ? 0 : s.dx;
      const sizeK = Math.min(1.25, Math.max(0.6, minDim / 900));
      const scroll = Math.max(1, document.documentElement.scrollHeight - H);
      const f = clamp01(window.scrollY / scroll);
      const timeOfStory = tt + f * CYCLE * 0.5;

      // Position in the cycle: separate -> discovery -> connection -> signature -> living -> ease back.
      const cyc = ((timeOfStory % CYCLE) + CYCLE) % CYCLE / CYCLE;
      const c = smooth(0, 0.4, cyc) * (1 - smooth(0.86, 1, cyc));
      const bell = smooth(0.42, 0.56, cyc) * (1 - smooth(0.7, 0.84, cyc));
      const cEff = c + (1 - c) * s.hold;
      const sigAmt = s.sig * (s.sigHold + (1 - s.sigHold) * bell);
      // Each cycle the links bend the other way, so the arrangement is never identical twice.
      const flip = Math.floor(timeOfStory / CYCLE) % 2 ? -1 : 1;

      // Nodes: gentle wander, plus approach towards their target as the connection forms.
      for (let i = 0; i < NODES; i++) {
        const app = s.approach * cEff;
        const wx = Math.sin(timeOfStory * 0.37 + i * 2.1) * 0.008;
        const wy = Math.cos(timeOfStory * 0.29 + i * 1.7) * 0.01;
        const fx = ease(s.bx[i], s.tx[i], app) + wx + dxUse;
        const fy = ease(s.by[i], s.ty[i], app) + wy + dyUse;
        NX[i] = fx * W;
        NY[i] = fy * H;
        const on = s.on[i] * s.alpha;
        nodes[i].setAttribute("cx", NX[i].toFixed(1));
        nodes[i].setAttribute("cy", NY[i].toFixed(1));
        nodes[i].setAttribute("opacity", (on * 1).toFixed(3));
        nodes[i].setAttribute("r", (3.2 * sizeK).toFixed(2));
        halos[i].setAttribute("cx", NX[i].toFixed(1));
        halos[i].setAttribute("cy", NY[i].toFixed(1));
        halos[i].setAttribute("r", (34 * sizeK).toFixed(1));
        halos[i].setAttribute("opacity", (on * 0.8).toFixed(3));
      }

      // Links: bend that flattens as they converge, with a little sway.
      for (let e = 0; e < EDGES.length; e++) {
        const [i, j] = EDGES[e];
        const ax = NX[i], ay = NY[i], bx = NX[j], by = NY[j];
        const dx = bx - ax, dy = by - ay;
        const len = Math.hypot(dx, dy) || 1;
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        const px = -dy / len, py = dx / len;
        const bend = len * 0.2 * (1 - 0.7 * cEff) * flip * (e % 2 ? -1 : 1) + Math.sin(timeOfStory * 0.23 + e * 1.7) * len * 0.04;
        QX[e] = mx + px * bend;
        QY[e] = my + py * bend;
        EV[e] = s.ew[e] * edgeMask[e] * s.flow * cEff * s.on[i] * s.on[j];
        linkEls[e].setAttribute("d", `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${QX[e].toFixed(1)} ${QY[e].toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`);
        linkEls[e].setAttribute("stroke-opacity", (EV[e] * 0.8 * s.alpha).toFixed(3));
        glowEls[e].setAttribute("d", linkEls[e].getAttribute("d") ?? "");
        glowEls[e].setAttribute("stroke-opacity", (EV[e] * 0.16 * s.alpha).toFixed(3));
      }

      // Particles: independent orbits, flow along links, or gather into the composition.
      for (let k = 0; k < visible; k++) {
        const p = particles[k];
        const a = p.anchor;
        const phi = p.phase + timeOfStory * p.spd;
        const ox = NX[a] + Math.cos(phi) * p.r * minDim;
        const oy = NY[a] + Math.sin(phi) * p.r * minDim * 0.6;

        const [i, j] = EDGES[p.edge];
        const u = (p.u0 + timeOfStory * p.es * (p.pulse ? 3 : 1)) % 1;
        const iu = 1 - u;
        const ex = iu * iu * NX[i] + 2 * iu * u * QX[p.edge] + u * u * NX[j];
        const ey = iu * iu * NY[i] + 2 * iu * u * QY[p.edge] + u * u * NY[j];

        const gp = clamp01((s.gather - p.delay) / Math.max(0.0001, 1 - p.delay));
        const gxp = p.gx * W + Math.sin(timeOfStory * 0.2 + p.phase) * 4;
        const gyp = p.gy * H + Math.cos(timeOfStory * 0.2 + p.phase) * 4;

        const wf = EV[p.edge] * (1 - gp);
        const wg = gp;
        const wo = Math.max(0, 1 - gp - Math.min(1, EV[p.edge]));
        const d = wo + wf + wg;
        const x = d > 1e-6 ? (wo * ox + wf * ex + wg * gxp) / d : ox;
        const y = d > 1e-6 ? (wo * oy + wf * ey + wg * gyp) / d : oy;
        const vis = Math.min(1, wo * s.on[a] + wf * 1.1 + wg * 0.9) * s.alpha * (p.pulse ? 1 : 0.8);

        p.el.setAttribute("cx", x.toFixed(1));
        p.el.setAttribute("cy", y.toFixed(1));
        p.el.setAttribute("r", (p.size * sizeK).toFixed(2));
        p.el.setAttribute("opacity", vis.toFixed(3));
      }

      // Wordmark: centred in the composition, fading in with the convergence. Stable: no motion of its own.
      const fs = Math.min(64, Math.max(16, minDim * 0.05)) * Math.max(0.8, Math.min(1.2, s.sigScale));
      const cx = W / 2 + dxUse * W;
      const cy = H / 2 + dyUse * H;
      const spacing = fs * TRACKING;
      if (Math.abs(fs - wmSize) > 0.5) {
        wmSize = fs;
        [wmRefl, wmBody, wmBrush, wmSheen].forEach((t) => {
          t.setAttribute("font-size", fs.toFixed(2));
          t.setAttribute("letter-spacing", spacing.toFixed(2));
        });
        wmBody.setAttribute("stroke-width", (fs * 0.14).toFixed(2));
      }
      // letter-spacing adds space after the last letter too; shift by half to keep the word centred.
      [wmRefl, wmBody, wmBrush, wmSheen].forEach((t) => {
        t.setAttribute("x", (cx + spacing / 2).toFixed(1));
        t.setAttribute("y", cy.toFixed(1));
      });
      // Fully opaque letters: links flow behind the word and never show through it.
      wm.setAttribute("opacity", (sigAmt * s.alpha).toFixed(3));
      wmRefl.setAttribute("transform", `translate(0 ${(2 * cy).toFixed(1)}) scale(1 -1)`);
      wmRefl.setAttribute("opacity", (sigAmt * 0.3 * s.alpha).toFixed(3));
      // One restrained sheen crosses the word while the links converge, then rests.
      const sweep = clamp01((cyc - 0.42) / 0.2);
      const tw = fs * (WORDMARK.length * 0.62 + WORDMARK.length * TRACKING);
      const sx = cx - tw * 0.8 + tw * 1.6 * sweep;
      sheen.setAttribute("x1", (sx - tw * 0.2).toFixed(1));
      sheen.setAttribute("x2", (sx + tw * 0.2).toFixed(1));
      wmSheen.setAttribute("opacity", (sweep > 0 && sweep < 1 ? Math.sin(Math.PI * sweep) * 0.75 * sigAmt : 0).toFixed(3));

      // Contact ripple: two delicate rings from the second point.
      if (pulseAt > -Infinity) {
        const age = (now - pulseAt) / 1000;
        const life = 1.8;
        rings.forEach((r, idx) => {
          const a2 = age - idx * 0.35;
          if (a2 < 0 || a2 > life) {
            r.setAttribute("opacity", "0");
            return;
          }
          const q = a2 / life;
          const cxr = NX[1] ?? W / 2;
          const cyr = NY[1] ?? H / 2;
          r.setAttribute("cx", cxr.toFixed(1));
          r.setAttribute("cy", cyr.toFixed(1));
          r.setAttribute("r", (minDim * (0.02 + 0.14 * q)).toFixed(1));
          r.setAttribute("opacity", ((1 - q) * 0.32 * s.alpha).toFixed(3));
        });
        if (age > 2.5) pulseAt = -Infinity;
      }
    };

    /** Adaptive density: if frames run long on this device, render fewer particles. */
    const sample = (gap: number) => {
      if (gap <= 0 || gap > 0.25) return;
      frameTimes.push(gap);
      if (frameTimes.length < 90) return;
      const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      frameTimes.length = 0;
      if (avg > 0.03 && density > 0.3) {
        density = Math.max(0.3, density * 0.75);
        visible = Math.max(4, Math.round(PARTICLES * density));
        applyVisible();
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const gap = last ? (now - last) / 1000 : 0;
      last = now;
      sample(gap);
      const dt = Math.min(0.05, gap);
      t += dt;
      const k = 1 - Math.exp(-dt * 3);
      easeArr(s.bx, tgt.bx, k);
      easeArr(s.by, tgt.by, k);
      easeArr(s.tx, tgt.tx, k);
      easeArr(s.ty, tgt.ty, k);
      easeArr(s.on, tgt.on, k);
      easeArr(s.ew, tgt.ew, k);
      s.flow = ease(s.flow, tgt.flow, k);
      s.gather = ease(s.gather, tgt.gather, k);
      s.sig = ease(s.sig, tgt.sig, k);
      s.sigHold = ease(s.sigHold, tgt.sigHold, k);
      s.sigScale = ease(s.sigScale, tgt.sigScale, k);
      s.scale = ease(s.scale, tgt.scale, k);
      s.approach = ease(s.approach, tgt.approach, k);
      s.hold = ease(s.hold, tgt.hold, k);
      s.alpha = ease(s.alpha, tgt.alpha, k);
      s.dx = ease(s.dx, tgt.dx, k);
      s.dy = ease(s.dy, tgt.dy, k);
      s.dyN = ease(s.dyN, tgt.dyN, k);
      if (t < 0.6) svg.style.opacity = smooth(0, 0.6, t).toFixed(3);
      else if (svg.style.opacity !== "1") svg.style.opacity = "1";
      draw(t, now);
    };

    const start = () => {
      if (raf || reduced || document.visibilityState !== "visible") return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.visibilityState === "visible" ? start() : stop());
    const onResize = () => {
      reflow();
      if (reduced) still();
    };

    if (reduced) {
      still();
    } else {
      svg.style.opacity = "0";
      draw(0, performance.now());
      start();
    }
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      unsubscribe();
      window.removeEventListener("vl:pulse", onPulse);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <svg ref={ref} className="connection" aria-hidden="true" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" />;
}
