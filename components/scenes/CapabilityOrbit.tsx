"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BarChart3, Cpu, Database, Network, Workflow, type LucideIcon } from "lucide-react";
import { divisions } from "@/lib/content";
import { LogoMark } from "@/components/ui/Logo";
import { useReducedMotion } from "@/lib/hooks";

/*
 * Core capabilities: the five VandLabs Intelligence capabilities on a tilted orbit, with the
 * VandLabs mark at its centre. Items nearer the viewer are larger and brighter. Rotation is slow and
 * automatic, pauses while the visitor interacts, and can be dragged horizontally with bounded
 * inertia. Vertical drags scroll the page as normal. The list beside the orbit is a complete,
 * keyboard-operable alternative, so nothing depends on dragging.
 */

/** One icon per capability, in the order of divisions.intelligence.disciplines. */
const ICON_SET: LucideIcon[] = [Cpu, BarChart3, Workflow, Database, Network];

const CAPS = divisions.intelligence.disciplines;
const N = CAPS.length;
const STEP = (Math.PI * 2) / N;
const RX = 35; // % of width
const RY = 17; // % of height
const AUTO = 0.0022; // radians per frame (about one revolution a minute)
const FRICTION = 0.93;
const MAX_VEL = 0.05;

/** Angle of item i on the ellipse. The front item (nearest the viewer) sits at PI/2. */
const pos = (angle: number, i: number) => {
  const t = angle + i * STEP;
  const z = Math.sin(t); // -1 far .. 1 near
  return {
    left: 50 + RX * Math.cos(t),
    top: 50 + RY * z,
    scale: 0.8 + 0.22 * ((z + 1) / 2),
    opacity: 0.5 + 0.5 * ((z + 1) / 2),
    z: Math.round((z + 1) * 50),
  };
};

const wrap = (a: number) => {
  let d = a % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
};

/** Wall clock in ms, read only from event handlers and the animation loop. */
const clock = () => (typeof performance === "undefined" ? 0 : performance.now());

const TICKS = Array.from({ length: 72 }, (_, i) => {
  const t = (i / 72) * Math.PI * 2;
  return { x: 250 + 175 * Math.cos(t), y: 200 + 68 * Math.sin(t) };
});

export function CapabilityOrbit() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const st = useRef({
    angle: Math.PI / 2,
    vel: 0,
    target: null as number | null,
    dragging: false,
    pending: null as { x: number; y: number } | null,
    lastX: 0,
    lastT: 0,
    lastInteract: 0,
    hover: false,
    visible: false,
    suppressClick: false,
    running: false,
    raf: 0,
  });

  // One animation loop, running only while the orbit is on screen and something is moving.
  // It is held in a ref so pointer and click handlers can wake it.
  const kickRef = useRef<() => void>(() => {});
  const kickLoop = () => kickRef.current();

  useEffect(() => {
    const s = st.current;
    const items = itemRefs;
    const render = () => {
      for (let i = 0; i < N; i++) {
        const el = items.current[i];
        if (!el) continue;
        const p = pos(s.angle, i);
        el.style.left = `${p.left}%`;
        el.style.top = `${p.top}%`;
        el.style.transform = `translate(-50%, -50%) scale(${p.scale})`;
        el.style.opacity = String(p.opacity);
        el.style.zIndex = String(p.z);
      }
    };
    const idleRotate = () => !reduced && !s.hover && !s.dragging && clock() - s.lastInteract > 3500;
    const frame = () => {
      s.raf = 0;
      s.running = true;
      if (s.dragging) {
        // the angle is set directly by pointer moves
      } else if (s.target !== null) {
        const d = wrap(s.target - s.angle);
        s.angle += d * 0.12;
        if (Math.abs(d) < 0.0008) {
          s.angle = s.target;
          s.target = null;
        }
      } else if (Math.abs(s.vel) > 0.00005) {
        s.angle += s.vel;
        s.vel *= FRICTION;
      } else if (idleRotate()) {
        s.angle += AUTO;
      }
      render();
      const moving = s.dragging || s.target !== null || Math.abs(s.vel) > 0.00005 || idleRotate();
      if (s.visible && moving) s.raf = requestAnimationFrame(frame);
      else s.running = false;
    };
    const kick = () => {
      if (!s.running && s.visible && !s.raf) s.raf = requestAnimationFrame(frame);
    };
    kickRef.current = kick;

    const io = stageRef.current
      ? new IntersectionObserver(
          ([e]) => {
            s.visible = e.isIntersecting;
            if (s.visible) kick();
          },
          { rootMargin: "120px" },
        )
      : null;
    if (stageRef.current && io) io.observe(stageRef.current);

    // While paused by interaction, a heartbeat resumes rotation once the pause has elapsed.
    const heartbeat = window.setInterval(() => {
      if (s.visible && !s.running) kick();
    }, 500);

    render();
    kick();
    return () => {
      io?.disconnect();
      window.clearInterval(heartbeat);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.running = false;
      kickRef.current = () => {};
    };
  }, [reduced]);

  const select = (i: number) => {
    const s = st.current;
    setActive(i);
    s.lastInteract = clock();
    s.vel = 0;
    const goal = Math.PI / 2 - i * STEP;
    s.target = s.angle + wrap(goal - s.angle);
    if (reduced) {
      // no travel: the orbit moves to the new position in one step
      s.angle = s.target;
      s.target = null;
    }
    kickLoop();
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    st.current.pending = { x: e.clientX, y: e.clientY };
    st.current.suppressClick = false;
    st.current.lastX = e.clientX;
    st.current.lastT = clock();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.dragging) {
      if (!s.pending) return;
      const dx = e.clientX - s.pending.x;
      const dy = e.clientY - s.pending.y;
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        s.pending = null; // a vertical gesture is a page scroll
        return;
      }
      if (Math.abs(dx) < 8) return;
      s.dragging = true;
      s.suppressClick = true;
      s.target = null;
      s.vel = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
      s.lastX = e.clientX;
      s.lastT = clock();
    }
    const dx = e.clientX - s.lastX;
    const now = clock();
    const dt = Math.max(8, now - s.lastT);
    s.lastX = e.clientX;
    s.lastT = now;
    s.angle += dx * 0.009;
    s.vel = Math.max(-MAX_VEL, Math.min(MAX_VEL, ((dx * 0.009) / dt) * 16.7));
    s.lastInteract = clock();
    kickLoop();
  };

  const endDrag = (e: React.PointerEvent) => {
    const s = st.current;
    if (s.dragging) {
      s.dragging = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
      kickLoop();
    }
    s.pending = null;
    s.lastInteract = clock();
  };

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
      <div className="lg:col-span-7">
        <div
          ref={stageRef}
          className="stage relative mx-auto aspect-[5/4] w-full touch-pan-y select-none border border-line"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") st.current.hover = true;
          }}
          onPointerLeave={() => {
            st.current.hover = false;
            st.current.lastInteract = clock();
          }}
          onFocus={() => (st.current.hover = true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              st.current.hover = false;
              st.current.lastInteract = clock();
            }
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          style={{ cursor: "grab" }}
        >
          <svg viewBox="0 0 500 400" className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
            <g fill="none" stroke="rgba(236,237,238,0.14)">
              <ellipse cx="250" cy="200" rx="175" ry="68" />
              <ellipse cx="250" cy="200" rx="128" ry="50" strokeOpacity="0.1" />
              <ellipse cx="250" cy="200" rx="78" ry="30" strokeOpacity="0.2" />
            </g>
            {TICKS.map((t, i) => (
              <circle key={i} cx={t.x} cy={t.y} r={i % 6 === 0 ? 1.6 : 0.8} fill="rgba(236,237,238,0.35)" />
            ))}
            <circle cx="250" cy="200" r="58" fill="#0D111A" stroke="rgba(236,237,238,0.3)" />
          </svg>

          <div className="absolute left-1/2 top-1/2 grid size-[104px] -translate-x-1/2 -translate-y-1/2 place-items-center" aria-hidden="true">
            <LogoMark className="h-9 w-auto text-[#ECEDEE]" />
          </div>

          {CAPS.map((label, i) => {
            const Icon = ICON_SET[i] ?? Cpu;
            const on = i === active;
            // initial position only: the animation loop owns these styles after mount
            const p = pos(Math.PI / 2, i);
            return (
              <button
                key={label}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => {
                  if (st.current.suppressClick) {
                    st.current.suppressClick = false;
                    return;
                  }
                  select(i);
                }}
                className="absolute flex flex-col items-center gap-2 transition-[opacity] duration-300"
                style={{ left: `${p.left}%`, top: `${p.top}%`, transform: `translate(-50%, -50%) scale(${p.scale})`, opacity: p.opacity, zIndex: p.z }}
              >
                <span
                  className={`grid size-11 place-items-center border transition-colors duration-300 md:size-12 ${
                    on ? "border-accent bg-accent text-[#070710]" : "border-[rgba(236,237,238,0.4)] bg-[#0D111A] text-[#ECEDEE]"
                  }`}
                >
                  <Icon className="size-5" strokeWidth={1.4} aria-hidden />
                </span>
                <span
                  data-active={on || undefined}
                  className="orbit-label whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.06em] text-[#ECEDEE]"
                >
                  {label}
                </span>
              </button>
            );
          })}

          <span className="fig absolute left-3 top-3 text-[#8290A0]">Fig. 03 — Core capabilities</span>
          <span className="fig absolute bottom-3 left-3 text-[#8290A0]">Drag to rotate</span>
          <span className="absolute bottom-3 right-3 size-2 bg-accent" aria-hidden />
        </div>
      </div>

      <div className="flex flex-col lg:col-span-5">
        <p className="label mb-4">Choose a capability</p>
        <ol className="border-t border-line">
          {CAPS.map((label, i) => {
            const on = i === active;
            return (
              <li key={label} className="border-b border-line">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => select(i)}
                  className="group grid w-full grid-cols-[2.5rem_1fr] items-baseline py-4 text-left md:py-5"
                >
                  <span className={`font-mono text-[12px] transition-colors duration-200 ${on ? "text-accent" : "text-dim"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={`text-[clamp(1.15rem,1.9vw,1.5rem)] font-medium leading-tight tracking-[-0.03em] transition-colors duration-200 ${on ? "text-fg" : "text-soft group-hover:text-fg"}`}>
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div key={active} className="hero-rise mt-8 border border-line bg-ink-2 p-6 md:p-8" style={{ ["--d" as string]: "0ms" }}>
          <p className="label mb-3">{CAPS[active]}</p>
          <p className="text-[clamp(1.15rem,1.7vw,1.4rem)] font-medium leading-snug tracking-tight">{divisions.intelligence.line}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-mute">{divisions.intelligence.body}</p>
          <Link href="/intelligence" className="btn btn-ghost mt-7">
            Explore VandLabs Intelligence
          </Link>
        </div>
      </div>
    </div>
  );
}
