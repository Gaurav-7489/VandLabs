"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * One persistent particle field behind every page. Each section of the site gives the same
 * particles a different formation; when the route changes, every particle springs from the
 * old formation to the new one, staggered, so Studio flows into Intelligence, Intelligence
 * into Services, and so on, instead of cutting.
 *
 *   studio        a twisting silk ribbon (craft, brand, motion)
 *   intelligence  a layered neural network with signals running along its links
 *   services      nine modules that rotate into place one after another
 *   work          a carousel of project frames turning in depth
 *   about         a core held by three tilted orbits
 *   contact       a signal wave sending packets outward
 *   legal         lines of a document with a reading head
 *   (contact runs full width above the form; every other section sits right of the headline)
 *   home          hidden (the globe owns the homepage); particles rest as dust
 *
 * The field sits on the right of the hero on desktop, fades out as the page scrolls past the
 * hero, pauses when nothing is visible and renders a still frame with reduced motion.
 */

type Key = "dust" | "studio" | "intelligence" | "services" | "work" | "about" | "contact" | "legal";
type Out = { x: number; y: number; s: number; a: number; c: number };

export function sceneFor(pathname: string): { key: Key; vis: number } {
  const seg = pathname.split("/").filter(Boolean);
  const top = seg[0] ?? "";
  const detail = seg.length > 1;
  switch (top) {
    case "":
      return { key: "dust", vis: 0 };
    case "studio":
      return { key: "studio", vis: 1 };
    case "intelligence":
      return { key: "intelligence", vis: 1 };
    case "services":
      return { key: "services", vis: detail ? 0 : 1 };
    case "works":
      return { key: "work", vis: detail ? 0 : 1 };
    case "products":
      return { key: "intelligence", vis: detail ? 0 : 1 };
    case "about":
      return { key: "about", vis: 1 };
    case "contact":
      return { key: "contact", vis: 1 };
    case "privacy":
    case "terms":
      return { key: "legal", vis: 0.8 };
    default:
      return { key: "dust", vis: 0.6 };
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

/* ---------- formations: particle i of n at time t → position in units of the region radius ---------- */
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

const F: Record<Key, (i: number, n: number, t: number, o: Out) => void> = {
  dust(i, n, t, o) {
    o.x = (hash(i) * 2 - 1) * 1.9;
    o.y = (hash(i + 0.5) * 2 - 1) * 1.3 + 0.06 * Math.sin(t * 0.3 + hash(i + 0.9) * 9);
    o.s = 0.9;
    o.a = 0.3;
    o.c = 0;
  },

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

export function SectionScene() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const target = useRef(sceneFor(pathname));
  const changed = useRef(0);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    target.current = sceneFor(pathname);
    changed.current++;
    if (canvasRef.current) canvasRef.current.dataset.scene = target.current.key;
    wakeRef.current();
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let desktop = true;
    let n = 0;
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let pa = new Float32Array(0);
    let ps = new Float32Array(0);
    let pc = new Float32Array(0);
    let follow: Key[] = [];
    let switchAt = new Float32Array(0);
    const o: Out = { x: 0, y: 0, s: 1, a: 1, c: 0 };

    let current: Key = target.current.key;
    let seenChange = changed.current;
    let vis = 0;
    const weight: Record<string, number> = {};
    let fg = "#fff";
    let accent = "#f60";
    let lastColour = -1;

    const setup = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      desktop = W >= 1024;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const next = desktop ? 420 : 240;
      if (next !== n) {
        n = next;
        px = new Float32Array(n);
        py = new Float32Array(n);
        vx = new Float32Array(n);
        vy = new Float32Array(n);
        pa = new Float32Array(n);
        ps = new Float32Array(n).fill(1);
        pc = new Float32Array(n);
        switchAt = new Float32Array(n);
        follow = new Array(n).fill(current);
        // start scattered, so the first formation assembles on arrival
        for (let i = 0; i < n; i++) {
          F.dust(i, n, 0, o);
          px[i] = o.x * 1.4;
          py[i] = o.y * 1.4;
        }
      }
    };
    setup();

    // Where the field sits. Below the desktop breakpoint there is no free column beside the copy, so the
    // field rests (base 0) rather than drawing behind text. Contact has its form on the right, so its signal runs along the bottom
    // edge of the screen instead. The region eases between placements, so nothing jumps.
    const region = (key: Key) => {
      if (key === "contact")
        return desktop
          ? { cx: W * 0.5, cy: H * 0.93, rx: W * 0.46, ry: Math.min(70, H * 0.07), base: 0.8 }
          : { cx: W * 0.5, cy: H * 0.95, rx: W * 0.44, ry: 30, base: 0 };
      return desktop
        ? { cx: W * 0.74, cy: H * 0.47, rx: Math.min(W * 0.2, H * 0.33), ry: Math.min(W * 0.2, H * 0.33), base: 1 }
        : { cx: W * 0.5, cy: H * 0.46, rx: W * 0.4, ry: W * 0.4, base: 0 };
    };
    const rg = { ...region(current) };

    // The loop sleeps whenever nothing would be drawn (phones, the homepage, below the hero),
    // so a hidden field costs no frames; a route change, scroll or resize wakes it again.
    let raf = 0;
    let running = false;
    let cleared = false;
    let last = performance.now();
    const t0 = last;
    const sleep = () => {
      running = false;
      cancelAnimationFrame(raf);
      if (!cleared) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cleared = true;
      }
      for (let i = 0; i < n; i++) follow[i] = current;
    };
    const wake = () => {
      if (running || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const frame = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = reduced ? 3 : (now - t0) / 1000;

      // route changed: every particle switches formation after its own small delay
      if (seenChange !== changed.current) {
        seenChange = changed.current;
        const nextKey = target.current.key;
        if (nextKey !== current) {
          current = nextKey;
          const at = now / 1000;
          for (let i = 0; i < n; i++) switchAt[i] = reduced ? 0 : at + hash(i + 7.7) * 0.55;
        }
      }

      const scrollFade = 1 - Math.min(1, Math.max(0, window.scrollY / (H * 0.85)));
      vis += (target.current.vis - vis) * Math.min(1, dt * (reduced ? 60 : 3));
      for (const k of Object.keys(F)) weight[k] = (weight[k] ?? 0) + (((k === current ? 1 : 0) - (weight[k] ?? 0)) * Math.min(1, dt * (reduced ? 60 : 2.2)));

      const goal = region(current);
      const re = reduced ? 1 : Math.min(1, dt * 2.6);
      rg.cx += (goal.cx - rg.cx) * re;
      rg.cy += (goal.cy - rg.cy) * re;
      rg.rx += (goal.rx - rg.rx) * re;
      rg.ry += (goal.ry - rg.ry) * re;
      rg.base += (goal.base - rg.base) * re;
      const { cx, cy, rx, ry, base } = rg;
      const alpha = vis * scrollFade * base;
      if (alpha < 0.01) {
        // nothing visible, and settled there: stop until something can change that
        const settled = Math.abs(goal.base - rg.base) < 0.01 && (target.current.vis === 0 || goal.base === 0 || scrollFade === 0) && Math.abs(target.current.vis - vis) < 0.01;
        if (settled) sleep();
        else if (!cleared) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          cleared = true;
        }
        return;
      }
      cleared = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (now - lastColour > 150) {
        const cs = getComputedStyle(document.documentElement);
        fg = cs.getPropertyValue("--color-fg").trim() || fg;
        accent = cs.getPropertyValue("--color-accent").trim() || accent;
        lastColour = now;
      }

      const sec = now / 1000;
      const k = 34;
      const damp = Math.exp(-dt * 9);
      for (let i = 0; i < n; i++) {
        if (follow[i] !== current && sec >= switchAt[i]) follow[i] = current;
        F[follow[i]](i, n, t, o);
        if (reduced) {
          px[i] = o.x;
          py[i] = o.y;
          vx[i] = vy[i] = 0;
          pa[i] = o.a;
          ps[i] = o.s;
          pc[i] = o.c;
          continue;
        }
        vx[i] = (vx[i] + (o.x - px[i]) * k * dt) * damp;
        vy[i] = (vy[i] + (o.y - py[i]) * k * dt) * damp;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
        const e = Math.min(1, dt * 5);
        pa[i] += (o.a - pa[i]) * e;
        ps[i] += (o.s - ps[i]) * e;
        pc[i] += (o.c - pc[i]) * e;
      }

      // intelligence: links drawn between the node particles, so the web forms as they arrive
      const wi = weight.intelligence ?? 0;
      if (wi > 0.01) {
        ctx.globalAlpha = 0.1 * wi * alpha;
        ctx.strokeStyle = fg;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const [a, b] of EDGES) {
          ctx.moveTo(cx + px[a] * rx, cy + py[a] * ry);
          ctx.lineTo(cx + px[b] * rx, cy + py[b] * ry);
        }
        ctx.stroke();
      }

      const unit = desktop ? 2 : 1.6;
      for (let pass = 0; pass < 2; pass++) {
        ctx.fillStyle = pass === 0 ? fg : accent;
        for (let i = 0; i < n; i++) {
          const w = pass === 0 ? 1 - pc[i] : pc[i];
          const a = pa[i] * w * alpha;
          if (a < 0.02) continue;
          const s = ps[i] * unit;
          ctx.globalAlpha = Math.min(1, a);
          ctx.fillRect(cx + px[i] * rx - s / 2, cy + py[i] * ry - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };
    wakeRef.current = wake;
    // the first frames wait for an idle moment, so the field never competes with page start-up
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const idle = ric(wake, { timeout: 2000 });

    const onResize = () => {
      setup();
      cleared = false;
      wake();
    };
    // scrolling back toward the top of a page can bring the field back into view
    const onScroll = () => {
      if (!running && desktop && window.scrollY < H * 0.85 && target.current.vis > 0) wake();
    };
    const onVis = () => {
      if (!document.hidden) return wake();
      running = false;
      cancelAnimationFrame(raf);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cic(idle);
      running = false;
      cancelAnimationFrame(raf);
      wakeRef.current = () => {};
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={canvasRef} className="section-scene" aria-hidden />;
}
