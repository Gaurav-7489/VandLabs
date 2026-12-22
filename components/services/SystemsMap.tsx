"use client";

import { useEffect, useRef } from "react";
import styles from "./SystemsMap.module.css";

/*
 * Custom Software hero artwork: a live map of a business's tools wired into one system.
 * Eight modules sit on circuit traces that run down through a human approval gate into
 * VandLabs Intelligence. Data packets travel the traces, modules flash as packets pass,
 * the gate lights when a packet clears it and the core pulses as each one lands. Behind
 * it, a slow flow field drifts. Everything pauses off-screen; reduced motion gets the
 * still map.
 */

const W = 400;
const H = 500;

type Mod = { id: string; label: string; x: number; y: number; icon: string };

/* Icon glyphs are drawn in a 12 x 12 box centred on the chip. */
const MODULES: Mod[] = [
  { id: "invoicing", label: "Invoicing", x: 90, y: 55, icon: "M3 1h6v10H3z M5 4h2 M5 6h2 M5 8h1" },
  { id: "reports", label: "Reports", x: 250, y: 55, icon: "M2 11h8 M3 9V6 M6 9V3 M9 9V5" },
  { id: "customers", label: "Customers", x: 50, y: 150, icon: "M4 5a1.6 1.6 0 1 0 0-.01 M1.5 10c0-2 1.2-3 2.5-3s2.5 1 2.5 3 M8.5 5a1.4 1.4 0 1 0 0-.01 M7.5 7.3c1.6-.4 3 .6 3 2.7" },
  { id: "staff", label: "Staff", x: 175, y: 150, icon: "M2 1h8v10H2z M6 5a1.4 1.4 0 1 0 0-.01 M4 9c0-1.3.9-2 2-2s2 .7 2 2" },
  { id: "documents", label: "Documents", x: 300, y: 150, icon: "M3 1h4l2 2v8H3z M7 1v2h2 M4.5 6h3 M4.5 8h3" },
  { id: "email", label: "Email", x: 50, y: 255, icon: "M1 3h10v6H1z M1 3l5 3.5L11 3" },
  { id: "calendar", label: "Calendar", x: 175, y: 255, icon: "M1.5 2.5h9v8h-9z M1.5 5h9 M4 1v3 M8 1v3 M4 7.5h1 M7 7.5h1" },
  { id: "tasks", label: "Tasks", x: 300, y: 255, icon: "M5 3h6 M5 6h6 M5 9h6 M1.5 3l.8.8L3.6 2.4 M1.5 6l.8.8 1.3-1.4 M1.5 9h2" },
];

const GATE = { x: 175, y: 385 };
const CORE = { x: 175, y: 452, r: 30 };

/* Each route runs from a top module, through the modules below it, along the bus, through the gate into the core. */
const ROUTES = [
  `M90 55 V95 H50 V340 H175 V${CORE.y - CORE.r}`,
  `M250 55 V95 H175 V${CORE.y - CORE.r}`,
  `M250 55 V95 H300 V340 H175 V${CORE.y - CORE.r}`,
];

const JOINTS: [number, number][] = [
  [50, 95],
  [175, 95],
  [250, 95],
  [300, 95],
  [50, 340],
  [175, 340],
  [300, 340],
];

const STATUSES = ["Syncing", "Updated", "Routing"];

function Chip({ m }: { m: Mod }) {
  const s = 15;
  const pins = [-8, -3, 2, 7];
  return (
    <g className={styles.chip} data-chip={m.id} transform={`translate(${m.x} ${m.y})`}>
      {/* corner brackets */}
      <path className={styles.bracket} d={`M${-s - 6} ${-s + 1}v-7h7 M${s - 1} ${-s - 6}h7v7 M${s + 6} ${s - 1}v7h-7 M${-s + 1} ${s + 6}h-7v-7`} />
      {pins.map((p) => (
        <g key={p} className={styles.pin}>
          <line x1={-s - 4} y1={p + 0.5} x2={-s} y2={p + 0.5} />
          <line x1={s} y1={p + 0.5} x2={s + 4} y2={p + 0.5} />
        </g>
      ))}
      <rect className={styles.body} x={-s} y={-s} width={s * 2} height={s * 2} rx={2} />
      <rect className={styles.face} x={-s + 4} y={-s + 4} width={s * 2 - 8} height={s * 2 - 8} rx={1} />
      <path className={styles.icon} d={m.icon} transform="translate(-6 -6)" />
      <text className={styles.label} x={s + 9} y={-2}>
        {m.label.toUpperCase()}
      </text>
      <text className={styles.status} data-status x={s + 9} y={9}>
        ACTIVE
      </text>
    </g>
  );
}

export function SystemsMap() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const packetLayer = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const layer = packetLayer.current;
    if (!el || !cv || !layer) return;
    const ctx = cv.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- background flow field ---------- */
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
      Math.sin(x * 0.006 + t * 0.15) * 1.6 + Math.cos(y * 0.008 - t * 0.11) * 1.4 + Math.sin((x + y) * 0.003 + t * 0.07);

    const seeds = Array.from({ length: 90 }, (_, i) => ({ u: ((i * 0.6180339) % 1), v: ((i * 0.3819661 + 0.17) % 1), w: 0.5 + ((i * 7) % 5) * 0.25 }));

    const drawField = (t: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, cw, ch);
      ctx.lineCap = "round";
      for (const sd of seeds) {
        let x = sd.u * cw * 1.2 - cw * 0.1;
        let y = sd.v * ch * 1.2 - ch * 0.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let k = 0; k < 46; k++) {
          const a = angle(x, y, t);
          x += Math.cos(a) * 7;
          y += Math.sin(a) * 7;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(205,220,240,${0.075 * sd.w})`;
        ctx.lineWidth = sd.w;
        ctx.stroke();
      }
    };

    /* ---------- packets ---------- */
    const NS = "http://www.w3.org/2000/svg";
    const routes = ROUTES.map((d) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      return { path: p, len: p.getTotalLength() };
    });
    const chips = new Map<string, SVGGElement>();
    el.querySelectorAll<SVGGElement>("[data-chip]").forEach((g) => chips.set(g.dataset.chip!, g));
    const gate = el.querySelector<SVGGElement>("[data-gate]");
    const core = el.querySelector<SVGGElement>("[data-core]");

    type Packet = { r: number; d: number; speed: number; head: SVGCircleElement; tail: SVGPolylineElement; hit: Set<string>; gated: boolean };
    const packets: Packet[] = [];
    const spawn = (r: number, d = 0) => {
      const tail = document.createElementNS(NS, "polyline");
      tail.setAttribute("class", styles.trail);
      const head = document.createElementNS(NS, "circle");
      head.setAttribute("r", "2.2");
      head.setAttribute("class", styles.packet);
      layer.append(tail, head);
      packets.push({ r, d, speed: 60 + Math.random() * 30, head, tail, hit: new Set(), gated: false });
    };

    const flash = (g: Element | null, cls: string) => {
      if (!g) return;
      g.classList.remove(cls);
      // re-adding the class on the next frame restarts its CSS animation
      requestAnimationFrame(() => g.classList.add(cls));
    };

    const setStatus = (g: SVGGElement) => {
      const s = g.querySelector<SVGTextElement>("[data-status]");
      if (!s || s.dataset.busy) return;
      s.dataset.busy = "1";
      s.textContent = STATUSES[Math.floor(Math.random() * STATUSES.length)].toUpperCase();
      s.classList.add(styles.statusBusy);
      setTimeout(() => {
        s.textContent = "ACTIVE";
        s.classList.remove(styles.statusBusy);
        delete s.dataset.busy;
      }, 1400);
    };

    if (reduced) {
      drawField(0);
      return () => ro.disconnect();
    }

    el.classList.add(styles.live);
    routes.forEach((_, i) => spawn(i, -i * 120));

    let raf = 0;
    let last = 0;
    let t = 0;
    let fieldClock = 0;
    let nextSpawn = 0.8;
    let visible = false;

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      t += dt;

      fieldClock += dt;
      if (fieldClock > 1 / 30) {
        drawField(t);
        fieldClock = 0;
      }

      nextSpawn -= dt;
      if (nextSpawn <= 0 && packets.length < 9) {
        spawn(Math.floor(Math.random() * routes.length));
        nextSpawn = 0.7 + Math.random() * 0.9;
      }

      for (let i = packets.length - 1; i >= 0; i--) {
        const pk = packets[i];
        const rt = routes[pk.r];
        pk.d += pk.speed * dt;
        if (pk.d < 0) {
          pk.head.setAttribute("opacity", "0");
          pk.tail.setAttribute("points", "");
          continue;
        }
        if (pk.d >= rt.len) {
          flash(core, styles.coreHit);
          pk.head.remove();
          pk.tail.remove();
          packets.splice(i, 1);
          continue;
        }
        const pt = rt.path.getPointAtLength(pk.d);
        pk.head.setAttribute("cx", pt.x.toFixed(1));
        pk.head.setAttribute("cy", pt.y.toFixed(1));
        pk.head.setAttribute("opacity", "1");
        const pts: string[] = [];
        for (let k = 0; k <= 5; k++) {
          const q = rt.path.getPointAtLength(Math.max(0, pk.d - k * 5));
          pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
        }
        pk.tail.setAttribute("points", pts.join(" "));

        for (const m of MODULES) {
          if (!pk.hit.has(m.id) && Math.abs(pt.x - m.x) < 2.5 && Math.abs(pt.y - m.y) < 2.5) {
            pk.hit.add(m.id);
            const g = chips.get(m.id)!;
            flash(g, styles.chipHit);
            if (Math.random() < 0.35) setStatus(g);
          }
        }
        if (!pk.gated && Math.abs(pt.x - GATE.x) < 1 && pt.y >= GATE.y) {
          pk.gated = true;
          flash(gate, styles.gateHit);
        }
      }

      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);
    const onVis = () => {
      if (document.hidden) visible = false;
      else if (el.getBoundingClientRect().bottom > 0) {
        visible = true;
        if (!raf) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      packets.forEach((p) => {
        p.head.remove();
        p.tail.remove();
      });
    };
  }, []);

  return (
    <div
      ref={root}
      className={styles.map}
      role="img"
      aria-label="A systems map: invoicing, reports, customers, staff, documents, email, calendar and tasks connected by live data lines that run through your approval into VandLabs Intelligence."
    >
      <canvas ref={canvas} className={styles.field} aria-hidden />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" className={styles.svg} aria-hidden>
        <defs>
          <pattern id="sm-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" className={styles.grid} />
          </pattern>
          <radialGradient id="sm-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f63131" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f63131" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sm-grid)" />
        {/* the map is nudged left so the right-hand labels clear the frame */}
        <g transform="translate(-10 0)">

        {/* traces */}
        {ROUTES.map((d) => (
          <path key={d} d={d} className={styles.trace} />
        ))}
        {ROUTES.map((d) => (
          <path key={`f${d}`} d={d} className={styles.traceFlow} />
        ))}
        {JOINTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={2.4} className={styles.joint} />
        ))}

        <g ref={packetLayer} />

        {MODULES.map((m) => (
          <Chip key={m.id} m={m} />
        ))}

        {/* approval gate */}
        <g data-gate className={styles.gate} transform={`translate(${GATE.x} ${GATE.y})`}>
          <rect className={styles.gateHalo} x={-13} y={-13} width={26} height={26} transform="rotate(45)" />
          <rect className={styles.gateBody} x={-10} y={-10} width={20} height={20} transform="rotate(45)" />
          <text className={styles.label} x={24} y={-2}>
            YOUR APPROVAL
          </text>
          <text className={`${styles.status} ${styles.gateStatus}`} x={24} y={9}>
            ARMED
          </text>
        </g>

        {/* core */}
        <g data-core className={styles.core} transform={`translate(${CORE.x} ${CORE.y})`}>
          <circle r={CORE.r + 22} fill="url(#sm-core)" className={styles.coreGlow} />
          <circle r={CORE.r + 6} className={styles.coreOrbit} />
          <circle r={CORE.r} className={styles.coreBody} />
          <circle r={CORE.r} className={styles.corePulse} />
          {/* the VandLabs VL mark (same paths as components/ui/Logo.tsx) */}
          <g className={styles.mark} transform="scale(0.05) translate(-630 -552)">
            <path d="M325 340H442L612 620L556 722Z" />
            <path d="M762 450H822L652 697H937L898 765H548Z" />
          </g>
          <text className={styles.label} x={CORE.r + 14} y={-2}>
            VANDLABS INTELLIGENCE
          </text>
          <text className={`${styles.status} ${styles.online}`} x={CORE.r + 14} y={9}>
            ONLINE
          </text>
        </g>
        </g>
      </svg>
    </div>
  );
}
