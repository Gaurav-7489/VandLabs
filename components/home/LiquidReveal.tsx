"use client";

import { useEffect, useId, useRef, type RefObject } from "react";
import { LogoMark } from "@/components/ui/Logo";

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// the wordmark's box, in SVG units
const W = 1200;
const H = 300;
const TOP = 62; // cap height top
const BASE = 238; // baseline

/** A wavy liquid surface at the given level, closed along the bottom of the box. */
function surface(level: number, amp: number, t: number, phase: number) {
  let d = `M0 ${H + 40}`;
  for (let x = 0; x <= W; x += 30) {
    const y = level + Math.sin(x * 0.011 + t * 1.9 + phase) * amp + Math.sin(x * 0.027 - t * 1.3 + phase * 2) * amp * 0.45;
    d += `L${x} ${y.toFixed(1)}`;
  }
  return `${d}L${W} ${H + 40}Z`;
}

/**
 * The VandLabs reveal between the tunnel and the globe flight: in the dusk sky the wordmark fills
 * with rising liquid while the letters ripple like water, settles crisp, then flows away to the
 * sky caption. Drawn in SVG, driven by its own 0–1 slice of the scroll.
 */
export function LiquidReveal({ progress, active }: { progress: RefObject<number>; active: boolean }) {
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const back = useRef<SVGPathElement>(null);
  const front = useRef<SVGPathElement>(null);
  const disp = useRef<SVGFEDisplacementMapElement>(null);
  const turb = useRef<SVGFETurbulenceElement>(null);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let eased = progress.current ?? 0;
    let prev = performance.now();
    const start = prev;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const t = (now - start) / 1000;
      eased += ((progress.current ?? 0) - eased) * (1 - Math.exp(-dt * 6));
      const p = eased;

      const show = smooth(0, 0.12, p);
      const fill = smooth(0.04, 0.68, p);
      const leave = smooth(0.76, 0.92, p);
      const settle = smooth(0.1, 0.72, p);

      if (root.current) {
        const visible = show * (1 - leave);
        root.current.style.opacity = String(visible);
        root.current.style.visibility = visible > 0.002 ? "visible" : "hidden";
        root.current.style.transform = `translate3d(0, ${leave * -60}px, 0) scale(${1 + leave * 0.06})`;
      }
      // the liquid climbs from below the baseline to above the cap height, calming as it fills
      const level = BASE + 30 - fill * (BASE - TOP + 60);
      const amp = 4 + 14 * (1 - fill) * (fill > 0.98 ? 0 : 1);
      front.current?.setAttribute("d", surface(level, amp, t, 0));
      back.current?.setAttribute("d", surface(level - 10, amp * 1.2, t * 0.8, 2.1));

      // the letters ripple like water at first, settle crisp, then melt away as the section leaves
      const wobble = 46 * (1 - settle) + 1.5 + leave * 70;
      disp.current?.setAttribute("scale", wobble.toFixed(1));
      turb.current?.setAttribute("baseFrequency", `${(0.006 + Math.sin(t * 0.6) * 0.0015).toFixed(4)} ${(0.018 + Math.cos(t * 0.5) * 0.003).toFixed(4)}`);

      if (mark.current) {
        const m = smooth(0.45, 0.7, p);
        mark.current.style.opacity = String(m);
        mark.current.style.transform = `translate3d(0, ${(1 - m) * 24}px, 0)`;
      }
      if (line.current) {
        const l = smooth(0.55, 0.78, p);
        line.current.style.opacity = String(l);
        line.current.style.transform = `translate3d(0, ${(1 - l) * 18}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, progress]);

  const clip = `vl-clip-${uid}`;
  const filter = `vl-liquid-${uid}`;
  const text = (
    <text
      x={W / 2}
      y={BASE}
      textAnchor="middle"
      textLength={W - 40}
      lengthAdjust="spacingAndGlyphs"
      fontSize={238}
      fontWeight={800}
      style={{ fontFamily: "var(--font-sans)", fontStretch: "88%" }}
    >
      VANDLABS
    </text>
  );

  return (
    <div
      ref={root}
      className="pointer-events-none absolute inset-0 z-[3] flex flex-col items-center justify-center px-[clamp(1.25rem,4.5vw,5rem)] text-white opacity-0 will-change-transform"
      style={{ visibility: "hidden" }}
      aria-hidden
    >
      <div ref={mark} className="mb-[clamp(1rem,3vw,2.5rem)] opacity-0">
        <LogoMark className="h-[clamp(28px,4vw,56px)] w-auto drop-shadow-[0_2px_24px_rgba(0,0,0,0.25)]" />
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[1500px] overflow-visible">
        <defs>
          <clipPath id={clip}>{text}</clipPath>
          <filter id={filter} x="-10%" y="-40%" width="120%" height="180%">
            <feTurbulence ref={turb} type="fractalNoise" baseFrequency="0.006 0.018" numOctaves={2} seed={7} result="noise" />
            <feDisplacementMap ref={disp} in="SourceGraphic" in2="noise" scale={46} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter={`url(#${filter})`}>
          {/* the empty letters, a faint vessel for the liquid */}
          <g fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.55)" strokeWidth={1.5}>{text}</g>
          <g clipPath={`url(#${clip})`}>
            <path ref={back} fill="rgba(255,255,255,0.45)" d={surface(BASE + 30, 18, 0, 2.1)} />
            <path ref={front} fill="#ffffff" d={surface(BASE + 30, 18, 0, 0)} />
          </g>
        </g>
      </svg>

      <p ref={line} className="t-eyebrow mt-[clamp(1rem,3vw,2.5rem)] !text-white/85 opacity-0 [text-shadow:0_1px_14px_rgba(0,0,0,0.35)]">
        Innovate. Create. Solve<span className="text-signal">.</span>
      </p>
    </div>
  );
}
