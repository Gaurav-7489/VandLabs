"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { reach } from "@/lib/content";
import { useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";

// smoothstep, kept here so this section never pulls three.js into the page bundle
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const GlobeScene = dynamic(() => import("@/components/three/GlobeScene"), { ssr: false });

/**
 * The globe flight. A tall section with a pinned full-screen canvas: scrolling through it climbs
 * from a dusk sky, up through the clouds, to the Earth with routes from the studio to each client.
 * Captions cross-fade with the flight; they are written straight to the DOM, and only while the
 * section is on screen, so the rest of the page pays nothing for it.
 */
export function GlobeFlight() {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("pinned");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const skyText = useRef<HTMLDivElement>(null);
  const globeText = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (gate.reduced) {
      if (skyText.current) skyText.current.style.opacity = "0";
      if (globeText.current) globeText.current.style.opacity = "1";
      return;
    }
    if (!gate.active) return;
    let raf = 0;
    const loop = () => {
      const p = progress.current ?? 0;
      const a = 1 - smooth(0.16, 0.32, p);
      const b = smooth(0.76, 0.9, p);
      if (skyText.current) {
        skyText.current.style.opacity = String(a);
        skyText.current.style.transform = `translate3d(0, ${(1 - a) * -40}px, 0)`;
      }
      if (globeText.current) {
        globeText.current.style.opacity = String(b);
        globeText.current.style.transform = `translate3d(0, ${(1 - b) * 40}px, 0)`;
      }
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [gate.active, gate.reduced, progress]);

  return (
    <section aria-labelledby="flight-title" className="theme-dark relative">
      <div ref={trackRef} className="relative h-[280svh] motion-reduce:h-[100svh]">
        <div ref={gateRef} className="sticky top-0 h-[100svh] overflow-hidden bg-[#6b4d4d]">
          {gate.mount ? (
            <GlobeScene progress={progress} pointer={pointer} places={reach} active={gate.active} reduced={gate.reduced} low={gate.low} />
          ) : (
            // without WebGL: a still dusk-to-space gradient behind the captions
            <div className="absolute inset-0 bg-[linear-gradient(to_top,#ff8f47_0%,#c77d7a_18%,#47538f_42%,#0b1230_70%,#000_100%)]" aria-hidden />
          )}

          {/* the flight dissolves into the black page below, and a soft vignette keeps captions readable */}
          <div className="fade-down pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[34%]" aria-hidden />
          <div className="vignette-eased pointer-events-none absolute inset-0" aria-hidden />

          <div className="container-x pointer-events-none relative z-[2] flex h-full flex-col pb-12 pt-28 text-white md:pb-16">
            <div className="relative flex-1">
              <div ref={skyText} className="absolute inset-x-0 top-[12%] text-center will-change-transform">
                <p className="t-eyebrow !text-white/80">Studio and clients</p>
                <p className="t-hero mx-auto mt-5 max-w-[14ch] drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)]">
                  Built in Wyoming<span className="text-signal">.</span>
                </p>
                <p className="t-lead mx-auto mt-6 max-w-[34ch] text-white [text-shadow:0_1px_14px_rgba(0,0,0,0.6)]">Scroll to fly up through the clouds to where our clients are.</p>
              </div>

              <div ref={globeText} className="absolute inset-x-0 bottom-0 opacity-0 will-change-transform">
                <h2 id="flight-title" className="t-display max-w-[12ch]">
                  Working across <span className="text-signal">borders.</span>
                </h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {reach.map((r) => (
                    <li
                      key={r.name}
                      className="flex h-8 items-center gap-2 border border-white/30 bg-black/50 px-3 text-[12px] font-semibold uppercase tracking-[0.08em]"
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
          <span className="absolute inset-x-0 bottom-0 z-[3] h-[2px] bg-white/10" aria-hidden>
            <span ref={bar} className="block h-full origin-left scale-x-0 bg-signal" />
          </span>
        </div>
      </div>
    </section>
  );
}
