"use client";

import Link from "next/link";
import { useState } from "react";
import { services } from "@/lib/content";
import { useReducedMotion } from "@/lib/hooks";

/*
 * /services: an original VandLabs hub drawn in isometric projection. The tower is a stack of
 * precision blocks on a fine ground grid; each of the four services sits on the ground with its
 * own arc up to the crown. Selecting a service (hover, focus or tap) brings its arc forward and
 * shows its existing short description with a link to its detail page.
 *
 * Accessibility: the selector list beside the scene is the keyboard and screen-reader interface.
 * The scene's markers are pointer shortcuts only (aria-hidden, not focusable), so nothing depends
 * on hover alone.
 */

const W = 800;
const H = 600;
const S = 48; // px per ground unit
const BASE = { x: 400, y: 368 };

/** Isometric projection: ground units (u, v) and height z (px) to screen pixels. */
const iso = (x: number, y: number, z = 0) => ({
  x: BASE.x + (x - y) * 0.866,
  y: BASE.y + (x + y) * 0.5 - z,
});

const f = (p: { x: number; y: number }) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

/** Ground positions for the four services, in ground units. */
const SITES = [
  { u: -5, v: -1 },
  { u: -1, v: -5 },
  { u: 5, v: 1 },
  { u: 1, v: 5 },
].map(({ u, v }) => ({ ...iso(u * S, v * S, 0) }));

const CROWN = iso(0, 0, 214);

const arcPath = (p: { x: number; y: number }) => {
  const mid = { x: (CROWN.x + p.x) / 2, y: (CROWN.y + p.y) / 2 - 150 };
  return `M${f(CROWN)} Q${f(mid)} ${f(p)}`;
};

/** Isometric box between heights z0 and z1, half-size w (px). Returns the three visible faces. */
function box(w: number, z0: number, z1: number) {
  const c = (x: number, y: number, z: number) => iso(x, y, z);
  const top = [c(-w, -w, z1), c(w, -w, z1), c(w, w, z1), c(-w, w, z1)];
  const right = [c(w, -w, z0), c(w, w, z0), c(w, w, z1), c(w, -w, z1)];
  const left = [c(-w, w, z0), c(w, w, z0), c(w, w, z1), c(-w, w, z1)];
  const poly = (pts: { x: number; y: number }[]) => pts.map(f).join(" ");
  return { top: poly(top), right: poly(right), left: poly(left) };
}

const BLOCKS = [
  { w: 128, z0: 0, z1: 14, top: "#131A27", side: "#0D111A" },
  { w: 46, z0: 14, z1: 196, top: "#131A27", side: "#0D111A" },
  { w: 78, z0: 110, z1: 124, top: "#1A2332", side: "#131A27" },
  { w: 66, z0: 196, z1: 214, top: "#1A2332", side: "#131A27" },
] as const;

const FLOOR = [iso(-4 * S, -4 * S), iso(4 * S, -4 * S), iso(4 * S, 4 * S), iso(-4 * S, 4 * S)].map(f).join(" ");

const GRID: string[] = [];
for (let i = -4; i <= 4; i++) {
  const a = iso(i * S, -4 * S);
  const b = iso(i * S, 4 * S);
  const c = iso(-4 * S, i * S);
  const d = iso(4 * S, i * S);
  GRID.push(`M${f(a)}L${f(b)}`, `M${f(c)}L${f(d)}`);
}

export function ServicesHub() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const current = services[active];

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
      <div className="relative lg:col-span-7">
        <div className="stage aspect-[4/3] w-full border border-line">
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
            <g stroke="rgba(236,237,238,0.07)" strokeWidth="1" fill="none">
              {GRID.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
            <polygon points={FLOOR} fill="none" stroke="rgba(236,237,238,0.16)" strokeWidth="1" />

            {/* arcs: the active service is brought forward in accent */}
            {SITES.map((p, i) => (
              <path
                key={`arc-${i}`}
                d={arcPath(p)}
                fill="none"
                stroke={i === active ? "#92BCDD" : "rgba(236,237,238,0.24)"}
                strokeWidth={i === active ? 1.6 : 1}
                strokeDasharray={i === active ? undefined : "3 5"}
                className="transition-[stroke] duration-300"
              />
            ))}

            {/* signals travel along every arc; the active one is brighter */}
            {!reduced &&
              SITES.map((p, i) => (
                <circle key={`sig-${i}`} r={i === active ? 4 : 2.5} fill={i === active ? "#92BCDD" : "#BAD6EF"} fillOpacity={i === active ? 1 : 0.6}>
                  <animateMotion dur={`${3.2 + i * 0.45}s`} begin={`${i * 0.7}s`} repeatCount="indefinite" path={arcPath(p)} />
                </circle>
              ))}

            {/* the tower */}
            {BLOCKS.map((b, i) => {
              const s = box(b.w, b.z0, b.z1);
              return (
                <g key={`blk-${i}`} stroke="rgba(236,237,238,0.28)" strokeWidth="1" strokeLinejoin="round">
                  <polygon points={s.left} fill={b.side} />
                  <polygon points={s.right} fill={b.side} />
                  <polygon points={s.top} fill={b.top} />
                </g>
              );
            })}
            <line x1={CROWN.x} y1={CROWN.y} x2={CROWN.x} y2={CROWN.y - 64} stroke="rgba(236,237,238,0.5)" strokeWidth="1" />
            <circle cx={CROWN.x} cy={CROWN.y - 64} r="4" fill="#92BCDD" />

            {/* ground markers */}
            {SITES.map((p, i) => (
              <g key={`gm-${i}`} transform={`translate(${p.x} ${p.y})`}>
                <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" fill="#0D111A" stroke={i === active ? "#92BCDD" : "rgba(236,237,238,0.5)"} />
              </g>
            ))}
          </svg>

          {/* pointer shortcuts over the scene: decorative, the list below is the accessible control */}
          {SITES.map((p, i) => (
            <button
              key={`hit-${i}`}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
              style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
            >
              <span
                className={`grid size-7 place-items-center border font-mono text-[11px] transition-colors duration-200 ${
                  i === active ? "border-accent bg-accent text-[#070710]" : "border-[rgba(236,237,238,0.45)] bg-[#0D111A] text-[#B4BDC9]"
                }`}
              >
                {services[i].index}
              </span>
            </button>
          ))}

          <span className="fig absolute left-3 top-3 text-[#8290A0]">Fig. 02 — Connected services</span>
          <span className="absolute bottom-3 right-3 size-2 bg-accent" aria-hidden />
        </div>
      </div>

      <div className="flex flex-col lg:col-span-5">
        <p className="label mb-4">Choose a capability</p>
        <ul className="border-t border-line" role="list">
          {services.map((s, i) => {
            const on = i === active;
            return (
              <li key={s.slug} className="border-b border-line">
                <button
                  type="button"
                  aria-pressed={on}
                  onFocus={() => setActive(i)}
                  onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setActive(i)}
                  onClick={() => setActive(i)}
                  className="group flex w-full items-baseline gap-4 py-5 text-left"
                >
                  <span className={`font-mono text-[12px] transition-colors duration-200 ${on ? "text-accent" : "text-dim"}`}>{s.index}</span>
                  <span className={`flex-1 text-[clamp(1.2rem,2vw,1.65rem)] font-medium leading-tight tracking-[-0.03em] transition-colors duration-200 ${on ? "text-fg" : "text-soft group-hover:text-fg"}`}>
                    {s.title}
                  </span>
                  <span className={`size-2 self-center transition-colors duration-200 ${on ? "bg-accent" : "bg-transparent"}`} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>

        <div key={current.slug} className="hero-rise mt-8 border border-line bg-ink-2 p-6 md:p-8" style={{ ["--d" as string]: "0ms" }}>
          <p className="label mb-3">
            {current.index} — {current.division === "studio" ? "VandLabs Studio" : "VandLabs Intelligence"}
          </p>
          <p className="text-[clamp(1.15rem,1.7vw,1.4rem)] font-medium leading-snug tracking-tight">{current.short}</p>
          <Link href={`/services/${current.slug}`} className="btn btn-ghost mt-7">
            Explore {current.title}
          </Link>
        </div>
      </div>
    </div>
  );
}
