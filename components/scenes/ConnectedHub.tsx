"use client";

import { useReducedMotion } from "@/lib/hooks";

/*
 * Home hero: VandLabs at the centre of a connected system, with Studio, Intelligence and the
 * Automotive Intelligence sector joined to it. The draw-in is CSS (no JavaScript needed), and the
 * travelling signals are SMIL, which is left out under reduced motion. The drawing is decorative:
 * every label it carries is also in the page text.
 */

const CORE = { x: 300, y: 300 };

const LINKS = [
  { id: "studio", label: "VandLabs Studio", to: { x: 132, y: 150 }, c: { x: 204, y: 196 }, delay: 0.7 },
  { id: "intelligence", label: "VandLabs Intelligence", to: { x: 468, y: 150 }, c: { x: 396, y: 196 }, delay: 1.05 },
  { id: "automotive", label: "Automotive Intelligence", to: { x: 300, y: 492 }, c: { x: 300, y: 390 }, delay: 1.4 },
] as const;

const linkPath = (to: { x: number; y: number }, c: { x: number; y: number }) =>
  `M${CORE.x} ${CORE.y} Q${c.x} ${c.y} ${to.x} ${to.y}`;

export function ConnectedHub() {
  const reduced = useReducedMotion();

  return (
    <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="hub-grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M30 0H0V30" fill="none" stroke="rgba(236,237,238,0.06)" strokeWidth="1" />
        </pattern>
        <radialGradient id="hub-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#92BCDD" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#92BCDD" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="600" height="600" fill="url(#hub-grid)" />
      <ellipse cx="300" cy="438" rx="250" ry="70" fill="none" stroke="rgba(236,237,238,0.12)" />
      <ellipse cx="300" cy="438" rx="168" ry="44" fill="none" stroke="rgba(236,237,238,0.08)" />

      <g className="hub-fade" style={{ ["--d" as string]: "0ms" }}>
        <circle cx={CORE.x} cy={CORE.y} r="150" fill="url(#hub-glow)" />
        <circle cx={CORE.x} cy={CORE.y} r="112" fill="none" stroke="rgba(236,237,238,0.14)" strokeDasharray="2 6" className="spin-slow" />
        <circle cx={CORE.x} cy={CORE.y} r="78" fill="#0D111A" stroke="rgba(236,237,238,0.35)" />
      </g>

      {LINKS.map((l) => (
        <path
          key={`line-${l.id}`}
          d={linkPath(l.to, l.c)}
          pathLength={1}
          fill="none"
          stroke="#92BCDD"
          strokeOpacity="0.75"
          strokeWidth="1.5"
          className="hub-link"
          style={{ ["--d" as string]: `${l.delay * 1000}ms` }}
        />
      ))}

      {/* the VandLabs mark, drawn at the centre */}
      <g transform={`translate(${CORE.x} ${CORE.y}) scale(0.19) translate(-631 -552)`}>
        <g fill="#ECEDEE" className="hub-pop" style={{ ["--d" as string]: "200ms" }}>
          <path d="M325 340H442L612 620L556 722Z" />
          <path d="M762 450H822L652 697H937L898 765H548Z" />
        </g>
      </g>

      {LINKS.map((l) => (
        <g key={`node-${l.id}`}>
          <g className="hub-pop" style={{ ["--d" as string]: `${(l.delay + 0.35) * 1000}ms` }}>
            <rect x={l.to.x - 15} y={l.to.y - 15} width="30" height="30" fill="#0D111A" stroke="rgba(236,237,238,0.55)" transform={`rotate(45 ${l.to.x} ${l.to.y})`} />
            <rect x={l.to.x - 4} y={l.to.y - 4} width="8" height="8" fill="#92BCDD" />
          </g>
          <text
            x={l.to.x}
            y={l.to.y - 34}
            textAnchor="middle"
            className="hub-label"
            style={{ fontFamily: "var(--font-mono)", ["--d" as string]: `${(l.delay + 0.45) * 1000}ms` }}
          >
            {l.label}
          </text>
        </g>
      ))}

      {!reduced &&
        LINKS.flatMap((l, i) => [
          <circle key={`s-out-${l.id}`} r="3.5" fill="#BAD6EF">
            <animateMotion dur={`${3.4 + i * 0.5}s`} begin={`${2.6 + i * 0.4}s`} repeatCount="indefinite" path={linkPath(l.to, l.c)} />
          </circle>,
          <circle key={`s-in-${l.id}`} r="2.5" fill="#ECEDEE" fillOpacity="0.85">
            <animateMotion
              dur={`${4.1 + i * 0.4}s`}
              begin={`${4.2 + i * 0.6}s`}
              repeatCount="indefinite"
              path={linkPath(l.to, l.c)}
              keyPoints="1;0"
              keyTimes="0;1"
              calcMode="linear"
            />
          </circle>,
        ])}
    </svg>
  );
}
