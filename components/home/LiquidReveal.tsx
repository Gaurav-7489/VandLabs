"use client";

import { useEffect, useId, useRef, type RefObject } from "react";
import styles from "./LiquidReveal.module.css";

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// the wordmark's box, in SVG units
const W = 1200;
const H = 300;
const TOP = 62; // cap height top
const BASE = 238; // baseline

// seconds for the liquid to fill the letters, once, as the page opens
const FILL_TIME = 1.7;
// where, in the 0–1 intro progress, the lockup turns to Studio, to Intelligence, and leaves
const STAGES = [0.2, 0.52, 0.84];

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
 * The opening sequence, in front of the tunnel. VandLabs fills with liquid once, on arrival, and
 * settles into plain, crisp letters; scrolling then steps the same wordmark back to a name plate
 * over Studio, and Studio turns over to Intelligence, before the sky of the globe flight opens.
 */
export function LiquidReveal({ progress, active }: { progress: RefObject<number>; active: boolean }) {
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const liquid = useRef<SVGGElement>(null);
  const solid = useRef<SVGGElement>(null);
  const back = useRef<SVGPathElement>(null);
  const front = useRef<SVGPathElement>(null);
  const disp = useRef<SVGFEDisplacementMapElement>(null);
  // seconds of the fill already played: kept across pauses, so it plays once and never restarts
  const played = useRef(0);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let stage = -1;
    let prev = performance.now();

    const settle = () => {
      // from here the wordmark is plain vector text: no filter, no clip, sharp at any scale
      liquid.current?.setAttribute("display", "none");
      solid.current?.removeAttribute("display");
      root.current?.setAttribute("data-settled", "");
    };
    if (played.current >= FILL_TIME) settle();

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const p = progress.current ?? 0;

      const next = STAGES.filter((s) => p >= s).length;
      if (next !== stage) {
        stage = next;
        root.current?.setAttribute("data-stage", String(next));
      }

      // wait behind the first-visit welcome; a visitor who has already scrolled on skips the fill
      if (played.current < FILL_TIME && document.documentElement.dataset.welcome !== "loading") {
        played.current = next > 0 ? FILL_TIME : played.current + dt;
        const t = played.current;
        const k = t / FILL_TIME;
        const fill = smooth(0, 0.92, k);
        const level = BASE + 24 - fill * (BASE - TOP + 50);
        const amp = 4 + 13 * (1 - fill);
        front.current?.setAttribute("d", surface(level, amp, t * 1.6, 0));
        back.current?.setAttribute("d", surface(level - 10, amp * 1.2, t * 1.3, 2.1));
        disp.current?.setAttribute("scale", (30 * (1 - smooth(0, 0.95, k))).toFixed(1));
        if (t >= FILL_TIME) settle();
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
      textLength={W - 20}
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
      data-stage="0"
      className={`${styles.root} pointer-events-none absolute inset-0 z-[4] flex items-center px-[clamp(1.25rem,4.5vw,5rem)] text-white`}
      aria-hidden
    >
      <div className={styles.lockup}>
        <svg viewBox={`0 0 ${W} ${H}`} className={`${styles.wordmark} overflow-visible`}>
          <defs>
            <clipPath id={clip}>{text}</clipPath>
            <filter id={filter} x="-5%" y="-20%" width="110%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.006 0.018" numOctaves={2} seed={7} result="noise" />
              <feDisplacementMap ref={disp} in="SourceGraphic" in2="noise" scale={30} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <g ref={liquid} filter={`url(#${filter})`}>
            {/* the empty letters, a faint vessel for the liquid */}
            <g fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.55)" strokeWidth={1.5}>{text}</g>
            <g clipPath={`url(#${clip})`}>
              <path ref={back} fill="rgba(255,255,255,0.45)" d={surface(BASE + 24, 17, 0, 2.1)} />
              <path ref={front} fill="#ffffff" d={surface(BASE + 24, 17, 0, 0)} />
            </g>
          </g>
          <g ref={solid} display="none" fill="#ffffff">{text}</g>
        </svg>

        <p className={`${styles.word} ${styles.studio}`}><span>Studio</span></p>
        <p className={`${styles.word} ${styles.intelligence}`}><span>Intelligence</span></p>

        <p className={`t-lead ${styles.line} ${styles.lineIntro} ${styles.introLine}`}>Digital experiences and business intelligence.</p>
        <p className={`t-lead ${styles.line} ${styles.lineDivision} ${styles.studioLine}`}>Brands, websites and digital products.</p>
        <p className={`t-lead ${styles.line} ${styles.lineDivision} ${styles.intelligenceLine}`}>AI, data and automation.</p>
      </div>
      <span className={styles.cue} />
    </div>
  );
}
