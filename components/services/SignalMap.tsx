"use client";

import { useEffect, useRef } from "react";
import styles from "./SignalMap.module.css";

/*
 * AI Engineering and Automation hero artwork: a signal tower standing on a city map, broadcasting
 * to the systems around a business. The tower is "your business, powered by VandLabs Intelligence";
 * five channels (SEO, social, website, listings, ads) float above the map on dotted drop lines. In a loop, an arc draws out to one node, a
 * signal travels along it, the node lights and pings the ground, then the next node takes over.
 * Radar rings spread from the tower base and a slow contour field drifts behind. Everything pauses
 * off-screen; reduced motion gets the still map with every arc shown.
 */

const W = 400;
const H = 500;

/* Ground plane: isometric projection of (u, v) map coordinates. */
const G = { a: 0.476, b: 0.275, c: -0.476, d: 0.275, e: 200, f: 345 };
const PLANE = `matrix(${G.a} ${G.b} ${G.c} ${G.d} ${G.e} ${G.f})`;

const TOP = { x: 200, y: 178 };

type Node = { id: string; label: string; x: number; y: number; ground: number; anchor: "start" | "end" | "middle" };
const NODES: Node[] = [
  { id: "seo", label: "SEO", x: 52, y: 250, ground: 352, anchor: "middle" },
  { id: "social", label: "Social", x: 112, y: 128, ground: 262, anchor: "middle" },
  { id: "website", label: "Website", x: 318, y: 150, ground: 282, anchor: "middle" },
  { id: "listings", label: "Listings", x: 336, y: 292, ground: 408, anchor: "middle" },
  { id: "ads", label: "Ads", x: 118, y: 362, ground: 440, anchor: "middle" },
];

const arcPath = (n: Node) => {
  const cx = (TOP.x + n.x) / 2;
  const cy = Math.min(TOP.y, n.y) - 70;
  return `M${TOP.x} ${TOP.y} Q${cx} ${cy} ${n.x} ${n.y}`;
};

/* Deterministic pseudo-random so server and client render the same map. */
const rand = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

function buildStreets() {
  const r = rand(7);
  const minor: string[] = [];
  const major: string[] = [];
  const R = 330;
  for (let k = -R; k <= R; k += 22) {
    const isMajor = Math.abs(k) % 110 === 0;
    for (const axis of [0, 1]) {
      // break minor streets into segments with gaps so the grid reads as a city, not graph paper
      let t = -R;
      while (t < R) {
        const len = isMajor ? 2 * R : 40 + r() * 140;
        const end = Math.min(R, t + len);
        const jitter = isMajor ? 0 : (r() - 0.5) * 4;
        const d = axis ? `M${t} ${k + jitter}H${end}` : `M${k + jitter} ${t}V${end}`;
        (isMajor ? major : minor).push(d);
        t = end + (isMajor ? 0 : 10 + r() * 40);
      }
    }
  }
  const dots: [number, number][] = [];
  for (let i = 0; i < 260; i++) dots.push([(r() - 0.5) * 2 * R, (r() - 0.5) * 2 * R]);
  return { minor: minor.join(" "), major: major.join(" "), dots };
}
const STREETS = buildStreets();

/* Highway and river curves across the plane. */
const HIGHWAY = "M-330 120 C-180 80 -60 40 40 -20 S220 -150 330 -170";
const RIVER = "M-330 -60 C-240 -40 -200 40 -120 60 S0 160 80 170 S260 230 330 300";

function Tower() {
  const base = 13;
  const top = 2;
  const y0 = 345;
  const y1 = TOP.y + 10;
  const levels = 13;
  const xAt = (y: number, side: -1 | 1) => TOP.x + side * (top + ((y - y1) / (y0 - y1)) * (base - top));
  const brace: string[] = [];
  for (let i = 0; i < levels; i++) {
    const ya = y1 + ((y0 - y1) * i) / levels;
    const yb = y1 + ((y0 - y1) * (i + 1)) / levels;
    brace.push(`M${xAt(ya, -1)} ${ya}L${xAt(yb, 1)} ${yb}M${xAt(ya, 1)} ${ya}L${xAt(yb, -1)} ${yb}M${xAt(yb, -1)} ${yb}H${xAt(yb, 1)}`);
  }
  return (
    <g className={styles.tower}>
      <path className={styles.towerLeg} d={`M${xAt(y0, -1)} ${y0}L${xAt(y1, -1)} ${y1}M${xAt(y0, 1)} ${y0}L${xAt(y1, 1)} ${y1}`} />
      <path className={styles.towerBrace} d={brace.join("")} />
      <path className={styles.towerLeg} d={`M${TOP.x} ${y1}V${TOP.y}`} />
      {/* antenna panels */}
      <rect className={styles.panel} x={TOP.x - 9} y={y1 + 18} width={3} height={14} />
      <rect className={styles.panel} x={TOP.x + 6} y={y1 + 18} width={3} height={14} />
      <rect className={styles.panel} x={TOP.x + 8} y={y1 + 62} width={3} height={11} />
      <circle className={styles.beacon} cx={TOP.x} cy={y1 + 4} r={1.6} />
    </g>
  );
}

export function SignalMap() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const signal = useRef<SVGCircleElement>(null);
  const signalTail = useRef<SVGPolylineElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const head = signal.current;
    const tail = signalTail.current;
    if (!el || !cv || !head || !tail) return;
    const ctx = cv.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- background contour field ---------- */
    let cw = 0;
    let ch = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = el.clientWidth;
      ch = el.clientHeight;
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const angle = (x: number, y: number, t: number) =>
      Math.sin(x * 0.005 + t * 0.12) * 1.5 + Math.cos(y * 0.007 - t * 0.09) * 1.3 + Math.sin((x - y) * 0.0025 + t * 0.05);
    const seeds = Array.from({ length: 80 }, (_, i) => ({ u: (i * 0.6180339) % 1, v: (i * 0.3819661 + 0.31) % 1, w: 0.5 + ((i * 7) % 5) * 0.22 }));
    const drawField = (t: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, cw, ch);
      ctx.lineCap = "round";
      for (const sd of seeds) {
        let x = sd.u * cw * 1.2 - cw * 0.1;
        let y = sd.v * ch * 1.2 - ch * 0.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let k = 0; k < 50; k++) {
          const a = angle(x, y, t);
          x += Math.cos(a) * 7;
          y += Math.sin(a) * 7;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(190,205,230,${0.055 * sd.w})`;
        ctx.lineWidth = sd.w;
        ctx.stroke();
      }
    };

    if (reduced) {
      drawField(0);
      el.classList.add(styles.still);
      return () => ro.disconnect();
    }
    el.classList.add(styles.live);

    /* ---------- broadcast cycle ---------- */
    const arcs = NODES.map((n) => el.querySelector<SVGPathElement>(`[data-arc="${n.id}"]`)!);
    const lens = arcs.map((a) => a.getTotalLength());
    const nodes = NODES.map((n) => el.querySelector<SVGGElement>(`[data-node="${n.id}"]`)!);
    const pings = NODES.map((n) => el.querySelector<SVGGElement>(`[data-ping="${n.id}"]`)!);
    const topNode = el.querySelector<SVGGElement>("[data-top]");
    arcs.forEach((a, i) => {
      a.style.strokeDasharray = `${lens[i]}`;
      a.style.strokeDashoffset = `${lens[i]}`;
    });

    const restart = (g: Element | null, cls: string) => {
      if (!g) return;
      g.classList.remove(cls);
      requestAnimationFrame(() => g.classList.add(cls));
    };

    const DRAW = 0.9; // arc draws out
    const TRAVEL = 1.1; // signal rides the arc
    const HOLD = 1.2; // node stays lit
    const FADE = 0.6;
    const CYCLE = DRAW + TRAVEL + HOLD + FADE;
    const order = [1, 2, 3, 4, 0];
    let step = 0;
    let phase = 0;
    let arrived = false;

    let raf = 0;
    let last = 0;
    let t = 0;
    let fieldClock = 0;
    let visible = false;
    const ease = (x: number) => 1 - Math.pow(1 - x, 3);

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      t += dt;
      fieldClock += dt;
      if (fieldClock > 1 / 30) {
        drawField(t);
        fieldClock = 0;
      }

      const i = order[step];
      const arc = arcs[i];
      const len = lens[i];
      if (phase === 0) restart(topNode, styles.topHit);
      phase += dt;

      if (phase < DRAW) {
        arc.style.opacity = "1";
        arc.style.strokeDashoffset = `${len * (1 - ease(phase / DRAW))}`;
        head.setAttribute("opacity", "0");
        tail.setAttribute("points", "");
      } else if (phase < DRAW + TRAVEL) {
        arc.style.strokeDashoffset = "0";
        const p = ease((phase - DRAW) / TRAVEL) * len;
        const pt = arc.getPointAtLength(p);
        head.setAttribute("cx", pt.x.toFixed(1));
        head.setAttribute("cy", pt.y.toFixed(1));
        head.setAttribute("opacity", "1");
        const pts: string[] = [];
        for (let k = 0; k <= 6; k++) {
          const q = arc.getPointAtLength(Math.max(0, p - k * 6));
          pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
        }
        tail.setAttribute("points", pts.join(" "));
      } else if (!arrived) {
        arrived = true;
        head.setAttribute("opacity", "0");
        tail.setAttribute("points", "");
        nodes[i].classList.add(styles.active);
        restart(nodes[i], styles.nodeHit);
        restart(pings[i], styles.pingHit);
      } else if (phase > DRAW + TRAVEL + HOLD) {
        const f = Math.min(1, (phase - DRAW - TRAVEL - HOLD) / FADE);
        arc.style.opacity = `${1 - f}`;
        if (f >= 1) {
          nodes[i].classList.remove(styles.active);
          arc.style.strokeDashoffset = `${len}`;
          step = (step + 1) % order.length;
          phase = 0;
          arrived = false;
        }
      }
      if (phase > CYCLE + 1) phase = 0;

      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible) start();
    });
    io.observe(el);
    const onVis = () => {
      const r = el.getBoundingClientRect();
      visible = !document.hidden && r.bottom > 0 && r.top < window.innerHeight;
      if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div
      ref={root}
      className={styles.map}
      role="img"
      aria-label="A signal tower on a city map, labelled Your business, powered by VandLabs Intelligence, broadcasting to its SEO, social, website, listings and ads around it."
    >
      <canvas ref={canvas} className={styles.field} aria-hidden />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" className={styles.svg} aria-hidden>
        <defs>
          <radialGradient id="sg-fade" cx="50%" cy="66%" r="55%">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="65%" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="sg-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <rect width={W} height={H} fill="url(#sg-fade)" />
          </mask>
          <radialGradient id="sg-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#9fc3ff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#9fc3ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* city map on the ground plane */}
        <g mask="url(#sg-mask)">
          <g transform={PLANE}>
            <path d={STREETS.minor} className={styles.streetMinor} vectorEffect="non-scaling-stroke" />
            <path d={STREETS.major} className={styles.streetMajor} vectorEffect="non-scaling-stroke" />
            <path d={RIVER} className={styles.river} vectorEffect="non-scaling-stroke" />
            <path d={HIGHWAY} className={styles.highway} vectorEffect="non-scaling-stroke" />
            {STREETS.dots.map(([u, v], i) => (
              <rect key={i} x={u} y={v} width={2.2} height={2.2} className={styles.lot} />
            ))}
            <circle r={70} className={styles.ringStatic} vectorEffect="non-scaling-stroke" />
            <circle r={150} className={styles.ringStatic} vectorEffect="non-scaling-stroke" />
            {[0, 1, 2].map((k) => (
              <circle key={k} r={160} className={styles.radar} style={{ animationDelay: `${k * 1.4}s` }} vectorEffect="non-scaling-stroke" />
            ))}
            <circle r={70} fill="url(#sg-glow)" />
            <rect x={-26} y={-26} width={52} height={52} className={styles.pad} vectorEffect="non-scaling-stroke" />
            <rect x={-18} y={-18} width={36} height={36} className={styles.padInner} vectorEffect="non-scaling-stroke" />
          </g>
        </g>

        {/* drop lines from each node to the ground */}
        {NODES.map((n) => {
          const gp = { x: n.x, y: n.ground };
          return (
            <g key={`d-${n.id}`}>
              <line x1={n.x} y1={n.y + 8} x2={gp.x} y2={gp.y} className={styles.drop} />
              <g data-ping={n.id} className={styles.ping} transform={`translate(${gp.x} ${gp.y})`}>
                <ellipse rx={3} ry={1.7} className={styles.groundDot} />
                <ellipse rx={14} ry={8} className={styles.pingRing} />
              </g>
            </g>
          );
        })}

        <Tower />

        {/* faint resting arcs, then the live arc that draws on top */}
        {NODES.map((n) => (
          <path key={`r-${n.id}`} d={arcPath(n)} className={styles.arcRest} />
        ))}
        {NODES.map((n) => (
          <path key={`a-${n.id}`} data-arc={n.id} d={arcPath(n)} className={styles.arc} />
        ))}
        <polyline ref={signalTail} className={styles.signalTail} />
        <circle ref={signal} r={2.6} className={styles.signal} opacity={0} />

        {NODES.map((n, i) => (
          <g key={n.id} data-node={n.id} className={styles.node} style={{ animationDelay: `${i * -0.9}s` }}>
            <g transform={`translate(${n.x} ${n.y})`}>
              <path d="M0 -7L5 0L0 7L-5 0Z" className={styles.gem} />
              <path d="M0 -7L5 0L0 1L-5 0Z" className={styles.gemTop} />
              <text className={styles.nodeLabel} x={0} y={-14} textAnchor={n.anchor}>
                {n.label.toUpperCase()}
              </text>
            </g>
          </g>
        ))}

        {/* the business at the top of the tower */}
        <g data-top className={styles.top} transform={`translate(${TOP.x} ${TOP.y})`}>
          <ellipse rx={30} ry={11} className={styles.topOrbit} />
          <path d="M0 -9L6.5 0L0 9L-6.5 0Z" className={styles.topGem} />
          <path d="M0 -9L6.5 0L0 1L-6.5 0Z" className={styles.gemTop} />
          <text className={styles.topLabel} x={0} y={-30} textAnchor="middle">
            YOUR BUSINESS
          </text>
          <text className={styles.topSub} x={0} y={-19} textAnchor="middle">
            POWERED BY VANDLABS INTELLIGENCE
          </text>
        </g>
      </svg>
    </div>
  );
}
