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
 * Screen 1. The headline takes the width of the page at the foot of the screen; the mark hangs in the
 * space above it and turns toward the pointer, so the type passes in front of the object. No loader and
 * no pin: about one viewport.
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
    <section data-theme="night" data-scene="dust" data-ambient="0.9" aria-labelledby="hero-title" className="from-night relative overflow-hidden">
      <div
        ref={gateRef}
        className="absolute inset-x-0 top-[9svh] h-[50svh] lg:left-[30%] lg:right-[-6%] lg:top-[1svh] lg:h-[72svh]"
      >
        {gate.mount && idle ? (
          <HeroSceneBoundary>
            <HeroScene pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} light={light} />
          </HeroSceneBoundary>
        ) : <MarkFallback />}
      </div>

      <div className="container-x pointer-events-none relative z-[2] flex min-h-[100svh] flex-col justify-end pb-6 pt-[54svh] [&_a]:pointer-events-auto">
        <div data-leave>
        <h1 id="hero-title" className="t-hero -ml-[0.04em]">
          <span className="block" data-reveal>Building systems</span>{" "}
          <span className="block text-accent" data-reveal style={{ ["--reveal-delay" as string]: "90ms" }}>that think.</span>
        </h1>
        </div>
        <div className="mt-8 flex flex-col gap-7 lg:mt-[-5.6rem] lg:ml-auto lg:w-[38%] xl:w-[34rem]">
          <p className="t-lead max-w-[34ch]" data-reveal style={{ ["--reveal-delay" as string]: "180ms" }}>
            We design brands, build software and automate business operations with AI.
          </p>
          <div className="btn-row" data-reveal style={{ ["--reveal-delay" as string]: "260ms" }}>
            <Link href="/contact" className="btn btn-primary">
              Start a project
            </Link>
            <a href="#work" className="btn btn-ghost btn-down">
              Explore our work
            </a>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 text-[15px] text-mute lg:mt-16">
          <p>Independent digital engineering studio</p>
          <p className="font-medium text-fg">
            Innovate. Create. Solve<span className="signal">.</span>
          </p>
          <p>{site.location}, working worldwide</p>
        </div>
      </div>
    </section>
  );
}
