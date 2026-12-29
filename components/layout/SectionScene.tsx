"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * The one continuous background of the site: a single field of particles behind every page that never
 * restarts. Sections do not own backgrounds; they ask this one to take a formation
 * (data-scene="...", data-ambient="0..1", read from whichever section crosses the middle of the screen),
 * and every particle springs from where it is to where it is needed, staggered. So the page reads as
 * one thought: loose dust gathers into a ribbon, the ribbon into a built structure, the structure
 * into a network, the network into ordered data, a wave, and finally two streams that meet.
 *
 *   wide formations (any section)   dust, ribbon, structure, network, data, wave, meet
 *   hero formations (inner pages)   studio, intelligence, services, work, about, contact, legal:
 *                                   beside the headline on wide screens, on arrival at a page
 *
 * Text always wins: particles and links fade out before they reach any line of text on screen, and
 * opaque surfaces simply cover the field. It sleeps while nothing would show, runs at half rate on
 * small or modest devices, and with reduced motion it is a still picture.
 */

type Hero = "studio" | "intelligence" | "services" | "work" | "about" | "contact" | "legal";
type Wide = "dust" | "ribbon" | "structure" | "network" | "data" | "wave" | "meet";
type Key = Hero | Wide;
type Out = { x: number; y: number; s: number; a: number; c: number };

/** A page's hero formation, the formation its other sections use unless they name one, and its level. */
export function sceneFor(pathname: string): { hero: Hero | null; rest: Wide; level: number } {
  const seg = pathname.split("/").filter(Boolean);
  const detail = seg.length > 1;
  switch (seg[0] ?? "") {
    case "":
      return { hero: null, rest: "dust", level: 1 };
    case "studio":
      return { hero: "studio", rest: "structure", level: 0.6 };
    case "intelligence":
      return { hero: "intelligence", rest: "network", level: 0.75 };
    case "services":
      // service pages carry a field of their own (ServiceParticleField)
      return detail ? { hero: null, rest: "dust", level: 0 } : { hero: "services", rest: "structure", level: 0.6 };
    case "works":
      return { hero: detail ? null : "work", rest: "ribbon", level: 0.6 };
    case "products":
      return { hero: detail ? null : "intelligence", rest: "data", level: 0.6 };
    case "about":
      return { hero: "about", rest: "ribbon", level: 0.6 };
    case "contact":
      return { hero: "contact", rest: "meet", level: 0.6 };
    case "privacy":
    case "terms":
      return { hero: "legal", rest: "dust", level: 0.5 };
    default:
      return { hero: null, rest: "dust", level: 0.8 };
  }
}

const TAU = Math.PI * 2;
const frac = (v: number) => v - Math.floor(v);
const hash = (n: number) => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

/* ---------- neural network topology (static) ---------- */
const LAYERS = [4, 6, 8, 6, 4];
const NODES: { x: number; y: number; l: number }[] = [];
LAYERS.forEach((m, l) => {
  for (let k = 0; k < m; k++) NODES.push({ x: -1.05 + (2.1 * l) / (LAYERS.length - 1), y: (k - (m - 1) / 2) * 0.27, l });
});
const EDGES: [number, number][] = [];
{
  let start = 0;
  for (let l = 0; l < LAYERS.length - 1; l++) {
    const next = start + LAYERS[l];
    for (let a = 0; a < LAYERS[l]; a++) for (let b = 0; b < LAYERS[l + 1]; b++) EDGES.push([start + a, next + b]);
    start = next;
  }
}
const nodeAct = (l: number, t: number) => {
  const wave = ((t * 0.9) % 6) - 0.5;
  return Math.exp(-(l - wave) * (l - wave) * 2);
};

function rect(q: number, w: number, h: number): [number, number] {
  // a point at fraction q along the perimeter of a w×h rectangle centred on 0, evenly spaced
  const L = 2 * (w + h);
  let d = q * L;
  if (d < w) return [-w / 2 + d, -h / 2];
  d -= w;
  if (d < h) return [w / 2, -h / 2 + d];
  d -= h;
  if (d < w) return [w / 2 - d, h / 2];
  d -= w;
  return [-w / 2, h / 2 - d];
}

/* ---------- hero formations: positions in units of the region radius ---------- */
const HERO: Record<Hero, (i: number, n: number, t: number, o: Out) => void> = {
  studio(i, n, t, o) {
    const rows = 7;
    const cols = Math.ceil(n / rows);
    const row = i % rows;
    const u = Math.floor(i / rows) / (cols - 1);
    const v = (row / (rows - 1) - 0.5) * 2;
    const centre = 0.42 * Math.sin(u * TAU * 1.15 + t * 0.7) + 0.14 * Math.sin(u * 7 - t * 1.1);
    const twist = Math.cos(u * Math.PI * 2.2 - t * 0.9);
    o.x = -1.15 + 2.3 * u + v * 0.05 * Math.sin(u * 9 + t);
    o.y = centre + v * 0.24 * twist;
    o.s = 1 + 0.5 * Math.abs(twist);
    o.a = 0.35 + 0.6 * Math.abs(twist);
    o.c = row === 0 || row === rows - 1 ? 1 : 0;
  },

  intelligence(i, n, t, o) {
    if (i < NODES.length) {
      const nd = NODES[i];
      const act = nodeAct(nd.l, t);
      o.x = nd.x;
      o.y = nd.y + 0.02 * Math.sin(t * 1.3 + i);
      o.s = 2.4 + act * 1.4;
      o.a = 0.75 + 0.25 * act;
      o.c = act;
      return;
    }
    const j = i - NODES.length;
    const [a, b] = EDGES[j % EDGES.length];
    const p = frac(t * 0.45 + hash(j) * 7);
    const A = NODES[a];
    const B = NODES[b];
    o.x = A.x + (B.x - A.x) * p;
    o.y = A.y + (B.y - A.y) * p;
    o.s = 1.1;
    o.a = 0.9 * Math.sin(p * Math.PI);
    o.c = hash(j + 0.3) > 0.72 ? 1 : 0;
  },

  services(i, n, t, o) {
    const P = Math.floor(n / 9);
    const k = Math.min(8, Math.floor(i / P));
    const m = i - k * P;
    const gx = (k % 3) - 1;
    const gy = Math.floor(k / 3) - 1;
    const cx = gx * 0.62;
    const cy = gy * 0.62;
    if (i >= P * 9) {
      o.x = 0;
      o.y = 0;
      o.s = 1;
      o.a = 0.6;
      o.c = 1;
      return;
    }
    const pulse = Math.sin(t * 1.6 - (gx + gy) * 0.9);
    const h = 0.48 * (1 + 0.07 * pulse);
    const cyc = t * 0.25 + k * 0.11;
    const f = frac(cyc);
    const rot = (Math.floor(cyc) + ease((f - 0.65) / 0.35)) * (Math.PI / 2);
    const [lx, ly] = rect(m / P, h, h);
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    o.x = cx + lx * cr - ly * sr;
    o.y = cy + lx * sr + ly * cr;
    o.s = 1.2;
    o.a = 0.55 + 0.35 * (pulse * 0.5 + 0.5);
    o.c = k === 4 ? 1 : 0;
  },

  work(i, n, t, o) {
    const frames = 5;
    const P = Math.floor(n / frames);
    const j = Math.min(frames - 1, Math.floor(i / P));
    const m = i - j * P;
    const th = (j * TAU) / frames + t * 0.28;
    const R = 0.78;
    const [lx, ly] = rect(Math.min(m / P, 0.999), 1.0, 0.64);
    const wx = Math.sin(th) * R + lx * Math.cos(th);
    const wz = Math.cos(th) * R - lx * Math.sin(th);
    const p = 1.6 / (2.4 - wz);
    const front = Math.cos(th);
    o.x = wx * p;
    o.y = ly * p;
    o.s = 0.8 + 0.8 * p;
    o.a = 0.2 + 0.75 * ((front + 1) / 2);
    o.c = ease((front - 0.72) / 0.28);
  },

  about(i, n, t, o) {
    const K = Math.round(n * 0.12);
    let x: number, y: number, z: number;
    let c = 0;
    let s = 1.1;
    if (i < K) {
      const yy = 1 - (2 * (i + 0.5)) / K;
      const r = Math.sqrt(1 - yy * yy);
      const ph = i * 2.39996 + t * 0.6;
      x = Math.cos(ph) * r * 0.17;
      y = yy * 0.17;
      z = Math.sin(ph) * r * 0.17;
      c = 1;
      s = 1.3;
    } else {
      const P = Math.floor((n - K) / 3);
      const ring = Math.min(2, Math.floor((i - K) / P));
      const m = i - K - ring * P;
      const dir = ring % 2 ? -1 : 1;
      let ph = (TAU * m) / P + t * 0.45 * dir;
      if (m < 2) {
        ph = t * 1.4 * dir + m * Math.PI + ring;
        c = 1;
        s = 2.8;
      }
      const inc = 1.2;
      const lx = Math.cos(ph) * 0.92;
      const ly = Math.sin(ph) * 0.92 * Math.cos(inc);
      const lz = Math.sin(ph) * 0.92 * Math.sin(inc);
      const rho = (ring * Math.PI) / 3;
      x = lx * Math.cos(rho) - ly * Math.sin(rho);
      y = lx * Math.sin(rho) + ly * Math.cos(rho);
      z = lz;
    }
    // slow global turn around the vertical axis, slight tilt toward the viewer
    const g = t * 0.2;
    const gx = x * Math.cos(g) + z * Math.sin(g);
    const gz = -x * Math.sin(g) + z * Math.cos(g);
    const tilt = 0.35;
    const gy = y * Math.cos(tilt) - gz * Math.sin(tilt);
    const fz = y * Math.sin(tilt) + gz * Math.cos(tilt);
    const p = 1 / (1 - fz * 0.28);
    o.x = gx * p;
    o.y = gy * p;
    o.s = s * p;
    o.a = 0.35 + 0.6 * ((fz + 1) / 2);
    o.c = c;
  },

  contact(i, n, t, o) {
    const S = 3;
    const P = Math.floor(n / S);
    const s = Math.min(S - 1, Math.floor(i / P));
    const u = (i - s * P) / (P - 1);
    const head = ((t * 0.25) % 1.4) - 0.2;
    const env = 0.22 + 0.78 * Math.exp(-((u - head) * (u - head)) / 0.025);
    o.x = -1.15 + 2.3 * u;
    o.y = env * 0.42 * Math.sin(u * 18 - t * 3 + s * 0.9) * (1 - s * 0.22);
    o.s = 1 + env * 0.6;
    o.a = 0.3 + 0.65 * env;
    o.c = s === 0 ? 1 : 0;
  },

  legal(i, n, t, o) {
    const rows = 9;
    const P = Math.floor(n / rows);
    const r = Math.min(rows - 1, Math.floor(i / P));
    const u = (i - r * P) / (P - 1);
    const len = r === rows - 1 ? 0.4 : 0.6 + 0.4 * hash(r + 3);
    const pos = (t * 0.35) % rows;
    const hr = Math.floor(pos);
    const hu = frac(pos);
    o.x = -1 + 2 * len * u;
    o.y = -0.85 + r * 0.21;
    o.s = 1;
    o.a = 0.5;
    o.c = r === hr ? Math.max(0, 1 - Math.abs(u - hu) * 10) : 0;
  },
};

/* ---------- wide formations: positions as fractions of the screen ---------- */
type Ctx = { t: number; scroll: number; aspect: number };

/** Nodes of the wide network: a loose, even scatter, each linked to its nearest neighbours. */
const WEB_N = 54;
const WEB: [number, number][] = Array.from({ length: WEB_N }, (_, i) => {
  const cols = 9;
  const col = i % cols;
  const row = Math.floor(i / cols);
  return [(col + 0.5 + (hash(i + 0.2) - 0.5) * 0.85) / cols, (row + 0.5 + (hash(i + 0.6) - 0.5) * 0.85) / 6];
});
const LINKS: [number, number][] = [];
WEB.forEach((a, i) => {
  WEB.map((b, j) => [Math.hypot((a[0] - b[0]) * 1.6, a[1] - b[1]), j] as const)
    .filter(([, j]) => j !== i)
    .sort((p, q) => p[0] - q[0])
    .slice(0, 3)
    .forEach(([, j]) => {
      if (!LINKS.some(([p, q]) => (p === i && q === j) || (p === j && q === i))) LINKS.push([i, j]);
    });
});

const WIDE: Record<Wide, (i: number, n: number, z: number, c: Ctx, o: Out) => void> = {
  dust(i, n, z, { t, scroll }, o) {
    o.x = frac(hash(i) + t * 0.0016 * z) * 1.06 - 0.03;
    o.y = frac(hash(i + 0.37) - t * 0.0024 * z - scroll * 0.07 * z) * 1.06 - 0.03;
    o.s = 0.5 + z * 0.7;
    o.a = z * z;
    o.c = 0;
  },

  // one wide band of silk across the screen; scrolling leans on its phase, so it flows with the page
  ribbon(i, n, z, { t, scroll }, o) {
    const u = frac(hash(i) + t * 0.0045 * z);
    const b = hash(i + 0.37);
    const phase = t * 0.11 + scroll * 0.5;
    const spread = (b - 0.5) * (0.12 + 0.24 * Math.abs(Math.sin(u * 3.1 + phase * 0.6)));
    o.x = u * 1.12 - 0.06;
    o.y = 0.52 + 0.2 * Math.sin(u * 4.4 + phase) + 0.06 * Math.sin(u * 10.5 - phase * 1.3) + spread;
    o.s = 0.5 + z * 0.75;
    o.a = z;
    o.c = b > 0.8 ? 0.8 : 0;
  },

  // floor and ceiling of one long room, drawn as points on a grid in perspective
  structure(i, n, z, { t, scroll }, o) {
    const lanes = 15;
    const half = i % 2;
    const k = Math.floor(i / 2);
    const lane = k % lanes;
    const rows = Math.ceil(n / 2 / lanes);
    const depth = frac(Math.floor(k / lanes) / rows - t * 0.008 - scroll * 0.12);
    const d = 0.9 + depth * 5;
    o.x = 0.5 + ((lane / (lanes - 1) - 0.5) * 2.3) / d;
    o.y = half ? 0.46 + 0.62 / d : 0.46 - 0.56 / d;
    o.s = 0.55 + 1.1 / d;
    o.a = Math.min(1, 1.5 / d) * Math.min(1, depth * 8) * Math.min(1, (1 - depth) * 5);
    o.c = lane === 7 ? 1 : 0;
  },

  network(i, n, z, { t }, o) {
    if (i < WEB_N) {
      const [x, y] = WEB[i];
      const on = Math.max(0, Math.sin(t * 0.5 + hash(i) * TAU));
      o.x = x + 0.008 * Math.sin(t * 0.21 + i);
      o.y = y + 0.012 * Math.cos(t * 0.17 + i * 1.7);
      o.s = 1.5 + on * 0.9;
      o.a = 0.7 + 0.3 * on;
      o.c = on > 0.6 ? 1 : 0.4;
      return;
    }
    // the rest travel the links as signals
    const j = i - WEB_N;
    const [a, b] = LINKS[j % LINKS.length];
    const p = frac(t * (0.05 + 0.05 * hash(j)) + hash(j + 0.4) * 7);
    o.x = WEB[a][0] + (WEB[b][0] - WEB[a][0]) * p;
    o.y = WEB[a][1] + (WEB[b][1] - WEB[a][1]) * p;
    o.s = 0.85;
    o.a = 0.75 * Math.sin(p * Math.PI);
    o.c = hash(j + 0.3) > 0.6 ? 1 : 0;
  },

  // every point has a column and a rank: the field as a slowly updating chart
  data(i, n, z, { t }, o) {
    const cols = 30;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const rows = Math.ceil(n / cols);
    const h = 0.32 + 0.3 * Math.sin(col * 0.42 + t * 0.16) + 0.22 * Math.sin(col * 0.17 - t * 0.11) + 0.1 * hash(col);
    o.x = (col + 0.5) / cols;
    o.y = 0.99 - (row / rows) * 0.92 * Math.max(0.1, h);
    o.s = 1.05;
    o.a = 0.3 + 0.6 * (row / rows);
    o.c = row >= rows - 2 ? 1 : 0;
  },

  wave(i, n, z, { t, scroll }, o) {
    const lines = 6;
    const l = i % lines;
    const u = Math.floor(i / lines) / Math.ceil(n / lines);
    const env = Math.sin(u * Math.PI);
    o.x = u * 1.04 - 0.02;
    o.y = 0.66 + (0.17 * Math.sin(u * 7.2 - t * 0.35 + l * 0.34 + scroll * 1.1) + 0.05 * Math.sin(u * 17 + t * 0.5)) * env + (l - 2.5) * 0.018;
    o.s = 0.7 + 0.5 * env;
    o.a = 0.35 + 0.55 * (1 - l / lines);
    o.c = l === 0 ? 1 : 0;
  },

  // two streams run in from either side and close on one point: the lead into the closing scene
  meet(i, n, z, { t }, o) {
    const side = i % 2 ? 1 : -1;
    const u = frac(hash(i) + t * (0.018 + 0.02 * z));
    const reach = Math.pow(1 - u, 1.25);
    o.x = 0.5 + side * reach * 0.56;
    o.y = 0.74 + (hash(i + 0.37) - 0.5) * (0.03 + 0.62 * reach * reach) + 0.05 * Math.sin(u * 5 + t * 0.3 + side) * reach;
    o.s = 0.6 + z * 0.7;
    o.a = z * Math.min(1, u * 5) * Math.min(1, (1 - u) * 6);
    o.c = u > 0.6 ? 1 : 0;
  },
};

const isWide = (k: Key): k is Wide => k in WIDE;
const TEXT = "h1,h2,h3,h4,p,li,dt,dd,blockquote,label,a,button,input,select,textarea,time";
const PAD = 14;

export function SectionScene() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const page = useRef(sceneFor(pathname));
  const rescan = useRef<() => void>(() => {});

  useEffect(() => {
    page.current = sceneFor(pathname);
    rescan.current();
  }, [pathname]);

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!el || !canvas || !ctx) return;
    // it is shown when a section asks for it (wake), so a page with nothing to draw does not drift in the background
    el.hidden = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const modest = (navigator.hardwareConcurrency ?? 8) <= 4;

    /* ---- what is on screen: the section that sets the scene, and the text to keep clear of ---- */
    const text = new Set<Element>();
    let key: Key = page.current.rest;
    let level = 0;
    let section: HTMLElement | null = null;
    const direct = () => {
      const p = page.current;
      const hero = !section || section.hasAttribute("data-hero");
      const own = section?.dataset.ambient;
      key = hero && p.hero && wideScreen ? p.hero : ((section?.dataset.scene as Wide | undefined) ?? p.rest);
      level = p.level * (own === undefined ? (hero && p.hero && wideScreen ? 1 / p.level : 0.7) : Number(own));
      el.dataset.scene = key;
      wake();
    };
    // its text is only watched while a section is near: hundreds of elements would cost time in every frame
    const textWatch = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) text.add(e.target);
      else text.delete(e.target);
    });
    const nearWatch = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.querySelectorAll(TEXT).forEach((node) => {
        if (node.closest("main section, footer") !== e.target) return;
        if (e.isIntersecting) return textWatch.observe(node);
        textWatch.unobserve(node);
        text.delete(node);
      });
    }, { rootMargin: "50% 0px" });
    const sectionWatch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) section = e.target as HTMLElement;
        direct();
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    let scanTimer = 0;
    const scan = () => {
      window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(() => {
        textWatch.disconnect();
        nearWatch.disconnect();
        sectionWatch.disconnect();
        text.clear();
        if (section && !section.isConnected) section = null;
        document.querySelectorAll("main section, footer").forEach((node) => { sectionWatch.observe(node); nearWatch.observe(node); });
        document.querySelectorAll(TEXT).forEach((node) => { if (node.closest("main") && !node.closest("main section")) textWatch.observe(node); });
        direct();
      }, 90);
    };
    rescan.current = scan;

    /* ---- the particles, in screen pixels ---- */
    let W = 0, H = 0, dpr = 1, n = 0, wideScreen = true;
    let px = new Float32Array(0), py = px, vx = px, vy = px, pa = px, ps = px, pc = px, shown = px, switchAt = px;
    let follow: Key[] = [];
    const o: Out = { x: 0, y: 0, s: 1, a: 1, c: 0 };
    const fg = "#e9efff", blue = "#7fa8ff", accent = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim() || "#f63131";
    const setup = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      wideScreen = W >= 1024;
      dpr = Math.min(window.devicePixelRatio || 1, wideScreen ? 1.5 : 1.25);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const next = W < 768 ? 130 : W < 1024 ? 220 : modest ? 340 : 460;
      if (next !== n) {
        n = next;
        px = new Float32Array(n); py = new Float32Array(n);
        vx = new Float32Array(n); vy = new Float32Array(n);
        pa = new Float32Array(n); ps = new Float32Array(n).fill(1); pc = new Float32Array(n);
        shown = new Float32Array(n); switchAt = new Float32Array(n);
        follow = new Array(n).fill("dust");
        for (let i = 0; i < n; i++) {
          px[i] = hash(i) * W;
          py[i] = hash(i + 0.37) * H;
        }
      }
    };

    /** Hero formations sit in the free column beside the headline; contact runs along the foot of the screen. */
    const region = (k: Key) =>
      k === "contact"
        ? { cx: W * 0.5, cy: H * 0.93, rx: W * 0.46, ry: Math.min(70, H * 0.07) }
        : { cx: W * 0.76, cy: H * 0.5, rx: Math.min(W * 0.2, H * 0.33), ry: Math.min(W * 0.2, H * 0.33) };

    let raf = 0;
    let running = false;
    let last = 0;
    const t0 = performance.now();
    let intensity = 0;
    let settled: Key = "dust";
    let web = 0, layers = 0;
    let rects: number[] = [];
    let readAt = 0, readY = -1;
    let scroll = window.scrollY;
    const pointer = { x: 0, y: 0, ex: 0, ey: 0 };

    const readRects = () => {
      rects = [];
      for (const node of text) {
        const r = node.getBoundingClientRect();
        if (r.width > 1 && r.bottom > -PAD && r.top < H + PAD) rects.push(r.left - PAD, r.top - PAD, r.right + PAD, r.bottom + PAD);
      }
    };
    const covered = (x: number, y: number) => {
      for (let r = 0; r < rects.length; r += 4) if (x > rects[r] && x < rects[r + 2] && y > rects[r + 1] && y < rects[r + 3]) return true;
      return false;
    };

    const frame = (now: number) => {
      if (!running) return;
      if (!reduced) raf = requestAnimationFrame(frame);
      // small and modest devices: about 30 frames a second is plenty for motion this slow
      if (!reduced && (modest || W < 1024) && now - last < 30) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = reduced ? 3 : (now - t0) / 1000;
      const quick = (rate: number) => (reduced ? 1 : 1 - Math.exp(-dt * rate));

      intensity += (level - intensity) * quick(2.4);
      el.style.setProperty("--ambient", Math.min(1, intensity).toFixed(3));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (reduced) running = false;
      if (level === 0 && intensity < 0.01) {
        running = false;
        cancelAnimationFrame(raf);
        // out of sight the layer is not drawn, and its drift is not composited on every frame of the page
        el.hidden = true;
        return;
      }

      if (window.scrollY !== readY || now - readAt > 400) {
        readRects();
        readY = window.scrollY;
        readAt = now;
      }
      scroll += (window.scrollY - scroll) * quick(8);
      pointer.ex += (pointer.x - pointer.ex) * quick(2.5);
      pointer.ey += (pointer.y - pointer.ey) * quick(2.5);

      // a new formation: every particle changes over after its own small delay
      const sec = now / 1000;
      if (key !== settled) {
        settled = key;
        for (let i = 0; i < n; i++) switchAt[i] = sec + hash(i + 7.7) * 0.6;
      }
      web += ((key === "network" ? 1 : 0) - web) * quick(1.4);
      layers += ((key === "intelligence" ? 1 : 0) - layers) * quick(1.8);

      const c: Ctx = { t, scroll: scroll / H, aspect: W / H };
      const g = region(key);
      const damp = Math.exp(-dt * 7);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < n; i++) {
        if (follow[i] !== key && (reduced || sec >= switchAt[i])) follow[i] = key;
        const k = follow[i];
        const z = 0.35 + 0.65 * hash(i + 0.71); // depth: nearer points are larger, brighter and move more
        let tx: number, ty: number;
        if (isWide(k)) {
          WIDE[k](i, n, z, c, o);
          tx = o.x * W - pointer.ex * 16 * z;
          ty = o.y * H + pointer.ey * 11 * z;
        } else {
          HERO[k](i, n, t, o);
          tx = g.cx + o.x * g.rx - pointer.ex * 8;
          ty = g.cy + o.y * g.ry + pointer.ey * 6;
        }
        const jump = Math.abs(tx - px[i]) > W * 0.7;
        if (reduced || (jump && follow[i] === settled && isWide(k))) {
          // wrapped round an edge (or a still picture): reappear there rather than fly across
          px[i] = tx; py[i] = ty; vx[i] = vy[i] = 0;
          if (!reduced) pa[i] = 0;
        } else {
          vx[i] = (vx[i] + (tx - px[i]) * 26 * dt) * damp;
          vy[i] = (vy[i] + (ty - py[i]) * 26 * dt) * damp;
          px[i] += vx[i] * dt;
          py[i] += vy[i] * dt;
        }
        const e = quick(5);
        pa[i] += (o.a - pa[i]) * e;
        ps[i] += (o.s - ps[i]) * e;
        pc[i] += (o.c - pc[i]) * e;
        // gone at once when text arrives, back slowly once it has passed
        const clear = covered(px[i], py[i]) ? 0 : 1;
        shown[i] += (clear - shown[i]) * quick(clear ? 2 : 16);
      }

      // links: the web of the wide network, and the layers of the Intelligence hero
      const link = (list: [number, number][], weight: number) => {
        if (weight < 0.02) return;
        ctx.strokeStyle = blue;
        ctx.lineWidth = 1;
        for (const [a, b] of list) {
          const clear = Math.min(shown[a], shown[b]);
          if (clear < 0.05 || covered((px[a] + px[b]) / 2, (py[a] + py[b]) / 2)) continue;
          ctx.globalAlpha = Math.min(1, clear * weight * intensity);
          ctx.beginPath();
          ctx.moveTo(px[a], py[a]);
          ctx.lineTo(px[b], py[b]);
          ctx.stroke();
        }
      };
      link(LINKS, 0.26 * web);
      link(EDGES, 0.14 * layers);

      const unit = isWide(key) ? 1.9 : 2;
      const tint = key === "intelligence" || isWide(key) ? blue : accent;
      for (let pass = 0; pass < 2; pass++) {
        ctx.fillStyle = pass === 0 ? fg : tint;
        for (let i = 0; i < n; i++) {
          const a = pa[i] * (pass === 0 ? 1 - pc[i] : pc[i]) * shown[i] * intensity * 0.85;
          if (a < 0.015) continue;
          const s = ps[i] * unit;
          ctx.globalAlpha = Math.min(1, a);
          ctx.fillRect(px[i] - s / 2, py[i] - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };
    const wake = () => {
      if (running || document.hidden || (level === 0 && intensity < 0.01)) return;
      running = true;
      el.hidden = false;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    setup();
    // the first frames wait for an idle moment, so the field never competes with page start-up
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const idle = ric(scan, { timeout: 2000 });

    const onResize = () => { setup(); direct(); };
    const onScroll = () => { if (reduced) wake(); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduced) return;
      pointer.x = (e.clientX / W) * 2 - 1;
      pointer.y = -((e.clientY / H) * 2 - 1);
    };
    const onVis = () => {
      if (!document.hidden) return wake();
      running = false;
      cancelAnimationFrame(raf);
    };
    const grow = new ResizeObserver(scan);
    grow.observe(document.body);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    // a section can ask for quiet while a picture of its own covers the screen
    window.addEventListener("vl:ambient", direct);
    return () => {
      cic(idle);
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(scanTimer);
      rescan.current = () => {};
      textWatch.disconnect();
      nearWatch.disconnect();
      sectionWatch.disconnect();
      grow.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("vl:ambient", direct);
    };
  }, []);

  return (
    <div ref={root} className="section-scene" aria-hidden>
      <span className="ambient-light" />
      <canvas ref={canvasRef} />
    </div>
  );
}
