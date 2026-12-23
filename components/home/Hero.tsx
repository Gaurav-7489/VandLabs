"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { useIsLight } from "@/lib/hooks";
import { MARK_BOX, sampleMark } from "@/lib/mark";
import { site } from "@/lib/content";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false, loading: MarkFallback });

/** The assembled mark drawn as dots: shown before WebGL loads and wherever it is unavailable. */
function MarkFallback() {
  const pts = useMemo(() => sampleMark(700, 7, 0.4), []);
  return (
    <svg
      viewBox={`${MARK_BOX.x - 220} ${MARK_BOX.y - 160} ${MARK_BOX.w + 440} ${MARK_BOX.h + 320}`}
      className="absolute inset-0 m-auto h-[78%] w-[78%]"
      aria-hidden
    >
      <circle cx="631" cy="552" r="380" fill="none" stroke="var(--color-accent)" strokeOpacity="0.22" strokeDasharray="2 9" />
      <ellipse cx="631" cy="552" rx="420" ry="150" fill="none" stroke="var(--color-accent)" strokeOpacity="0.28" transform="rotate(-8 631 552)" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={i % 29 === 0 ? 3 : 2.1} fill={i % 37 === 0 ? "var(--color-signal)" : "var(--color-accent)"} fillOpacity={0.75} />
      ))}
    </svg>
  );
}

class HeroSceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <MarkFallback /> : this.props.children; }
}

/**
 * Screen 1. Copy on the left, the point structure on the right (below the copy on small screens),
 * so the visual never sits under the headline. No loader and no pin: about one viewport.
 */
export function Hero() {
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const light = useIsLight();
  // WebGL starts once the main thread is idle, so it never competes with the first paint or first input.
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setIdle(true), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setIdle(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section data-theme="night" data-ambient="0.85" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="container-x relative grid min-h-[100svh] grid-rows-[1fr_auto] pt-24 lg:pt-28">
        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="relative z-[2] lg:col-span-7 xl:col-span-7">
            <p className="t-eyebrow" data-reveal style={{ ["--reveal-delay" as string]: "0ms" }}>
              Independent digital engineering studio
            </p>
            <h1 id="hero-title" className="t-hero mt-6 max-w-[11ch]" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
              Building systems <span className="text-accent">that think.</span>
            </h1>
            <p className="t-lead mt-7 max-w-[38ch] text-mute" data-reveal style={{ ["--reveal-delay" as string]: "160ms" }}>
              We design brands, build software and automate business operations with AI.
            </p>
            <div className="btn-row mt-9" data-reveal style={{ ["--reveal-delay" as string]: "240ms" }}>
              <Link href="/contact" className="btn btn-primary">
                Start a project
              </Link>
              <a href="#work" className="btn btn-ghost btn-down">
                Explore our work
              </a>
            </div>
          </div>

          <div
            ref={gateRef}
            className="relative z-[1] -mx-[clamp(1.25rem,4.5vw,5rem)] h-[44svh] min-h-[300px] lg:absolute lg:inset-y-0 lg:right-[-4vw] lg:mx-0 lg:h-auto lg:w-[56%]"
          >
            {gate.mount && idle ? (
              <HeroSceneBoundary>
                <HeroScene pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} light={light} />
              </HeroSceneBoundary>
            ) : <MarkFallback />}
          </div>
        </div>

        <div className="relative z-[2] flex flex-wrap items-center justify-between gap-4 border-t border-line py-5">
          <p className="text-[15px] font-medium tracking-[-0.01em]">
            Innovate. Create. Solve<span className="signal">.</span>
          </p>
          <p className="t-eyebrow">{site.location} · Working worldwide</p>
        </div>
      </div>
    </section>
  );
}
