"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { reach } from "@/lib/content";
import { useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { ZoomTunnel } from "@/components/home/ZoomTunnel";
import { LiquidReveal } from "@/components/home/LiquidReveal";
import styles from "./GlobeFlight.module.css";

// scroll lengths, in viewport heights: the opening (VandLabs, Studio, Intelligence, in front of the
// tunnel), then the flight itself
const INTRO_VH = 135;
const FLIGHT_VH = 115;
const INTRO_END = INTRO_VH / (INTRO_VH + FLIGHT_VH);

/** A read-only view of a 0–1 progress ref, remapped to the part between from and to. */
function slice(source: RefObject<number>, from: number, to: number): RefObject<number> {
  return {
    get current() {
      return Math.min(1, Math.max(0, ((source.current ?? 0) - from) / (to - from)));
    },
  } as RefObject<number>;
}

// smoothstep, kept here so this section never pulls three.js into the page bundle
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function FlightBackdrop() {
  return <div className="absolute inset-0 bg-black" aria-hidden>
    <div className="absolute inset-0 bg-[linear-gradient(to_top,#f18e50,#9f7779_28%,#344366_60%,#10192f)]" style={{ opacity: "var(--flight-sky, 0)" }} />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,#22272e,transparent_65%)]" />
    <div className="absolute inset-0 bg-[url(/textures/earth-poster.webp)] bg-contain bg-center bg-no-repeat" style={{
      opacity: "var(--flight-earth, 1)",
      transform: "translate3d(0,var(--flight-y,0%),0) scale(var(--flight-scale,1))",
    }} />
  </div>;
}

const GlobeScene = dynamic(() => import("@/components/three/GlobeScene"), { ssr: false, loading: FlightBackdrop });

class FlightBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <FlightBackdrop /> : this.props.children; }
}

/**
 * The globe flight. A tall section with a pinned full-screen canvas. It opens on the VandLabs
 * wordmark in front of a tunnel of the studio's photographs, names the two divisions, and melts into
 * a dusk sky; scrolling on climbs up through the clouds to the Earth with routes from the studio to
 * each client. Captions change with the flight; their state is written straight to the DOM, and only
 * while the section is on screen, so the rest of the page pays nothing for it.
 */
export function GlobeFlight() {
  const [trackRef, scroll] = useScrollProgress<HTMLDivElement>("pinned");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("450px");
  // with reduced motion there is no tunnel: the flight starts at the top
  const tunnel = !gate.reduced;
  const introProgress = useMemo(() => slice(scroll, 0, INTRO_END), [scroll]);
  const progress = useMemo(() => (tunnel ? slice(scroll, INTRO_END, 1) : scroll), [scroll, tunnel]);
  const pointer = usePointer();
  const captions = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (gate.reduced) {
      const backdrop = gateRef.current;
      if (backdrop) {
        backdrop.style.setProperty("--flight-sky", "0");
        backdrop.style.setProperty("--flight-earth", "1");
        backdrop.style.setProperty("--flight-y", "0%");
        backdrop.style.setProperty("--flight-scale", "1");
      }
      captions.current?.setAttribute("data-caption", "globe");
      return;
    }
    if (!gate.active) return;
    let raf = 0;
    let last = -1;
    const loop = () => {
      const raw = scroll.current ?? 0;
      if (raw === last) { raf = requestAnimationFrame(loop); return; }
      last = raw;
      const p = progress.current ?? 0;
      // the sky caption arrives as the opening leaves; the globe caption as the Earth comes into frame
      const intro = tunnel ? (introProgress.current ?? 0) : 1;
      captions.current?.setAttribute("data-caption", intro < 0.92 ? "none" : p < 0.56 ? "sky" : "globe");
      const backdrop = gateRef.current;
      const rise = smooth(0.36, 0.85, p);
      if (backdrop) {
        backdrop.style.setProperty("--flight-sky", String(1 - smooth(0.15, 0.65, p)));
        backdrop.style.setProperty("--flight-earth", String(rise));
        backdrop.style.setProperty("--flight-y", `${(1 - rise) * 95}%`);
        backdrop.style.setProperty("--flight-scale", String(0.75 + rise * 0.25));
      }
      if (bar.current) bar.current.style.transform = `scaleX(${raw})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [gate.active, gate.reduced, gateRef, introProgress, progress, scroll, tunnel]);

  return (
    <section aria-labelledby="flight-title" data-ambient="0" className="theme-dark relative">
      <div
        ref={trackRef}
        className={`relative ${gate.reduced ? "h-[100svh]" : "motion-reduce:h-[100svh]"}`}
        style={gate.reduced ? undefined : { height: `${100 + INTRO_VH + FLIGHT_VH}svh` }}
      >
        <div ref={gateRef} className="sticky top-0 h-[100svh] overflow-hidden bg-black">
          {gate.mount && !gate.reduced ? (
            <FlightBoundary>
              <GlobeScene progress={progress} pointer={pointer} places={reach} active={gate.active} reduced={gate.reduced} low={gate.low} />
            </FlightBoundary>
          ) : <FlightBackdrop />}

          {tunnel && <ZoomTunnel progress={introProgress} active={gate.active} low={gate.low} webgl={!gate.fallback} />}
          {tunnel && <LiquidReveal progress={introProgress} active={gate.active} />}
          {/* the opening is drawn, so its message is also given as text */}
          <p className="sr-only">
            VandLabs Studio: brands, websites and digital products. VandLabs Intelligence: AI, data and automation.
          </p>

          {/* the flight dissolves into the black page below, and a soft vignette keeps captions readable */}
          <div className="fade-down pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[34%]" aria-hidden />
          <div className={`${styles.shade} pointer-events-none absolute inset-0 z-[1]`} aria-hidden />
          <div className="vignette-eased pointer-events-none absolute inset-0" aria-hidden />

          <div className="container-x pointer-events-none relative z-[2] flex h-full flex-col pb-12 pt-28 text-white md:pb-16">
            <div ref={captions} data-caption="none" className={styles.captions}>
              <div className={`${styles.caption} ${styles.sky}`}>
                <p className={`t-eyebrow !text-white/80 ${styles.fade}`}>Studio and clients</p>
                <p className="t-display mt-5">
                  <span className={styles.line}><span>Based in Newark,</span></span>
                  <span className={styles.line}><span>Delaware<span className="text-signal">.</span></span></span>
                </p>
              </div>

              <div className={`${styles.caption} ${styles.globe}`}>
                <h2 id="flight-title" className="t-display">
                  <span className={styles.line}><span>Working</span></span>{" "}
                  <span className={styles.line}><span>across</span></span>{" "}
                  <span className={styles.line}><span className="text-signal">borders.</span></span>
                </h2>
                <ul className={`mt-6 flex flex-wrap gap-2 ${styles.fade}`}>
                  {reach.map((r) => (
                    <li
                      key={r.name}
                      className="flex min-h-8 items-center gap-2 border border-white/30 bg-black/50 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.06em]"
                    >
                      <span className={`size-1.5 ${r.hq ? "bg-white" : "bg-signal"}`} aria-hidden />
                      {r.name}, {r.detail.split(" · ")[0]}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* flight progress */}
          <span className="absolute inset-x-0 bottom-0 z-[5] h-[2px] bg-white/10" aria-hidden>
            <span ref={bar} className="block h-full origin-left scale-x-0 bg-signal" />
          </span>
        </div>
      </div>
    </section>
  );
}
