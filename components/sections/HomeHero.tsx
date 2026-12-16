"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { Split } from "@/components/ui/Split";
import { site } from "@/lib/content";

const StructureScene = dynamic(() => import("@/components/three/StructureScene"), { ssr: false });

/** Static drawing shown before WebGL is confirmed, and instead of it when WebGL is unavailable. */
function StructureDrawing() {
  return (
    <svg viewBox="0 0 400 400" className="absolute left-1/2 top-1/2 w-[62%] max-w-[520px] -translate-x-1/2 -translate-y-1/2" aria-hidden>
      <g fill="none" stroke="#f2f0ea" strokeOpacity=".7" strokeWidth="1.2">
        <rect x="70" y="70" width="260" height="260" transform="rotate(8 200 200)" />
        <rect x="108" y="108" width="184" height="184" transform="rotate(-14 200 200)" />
        <rect x="142" y="142" width="116" height="116" transform="rotate(45 200 200)" />
      </g>
      <line x1="200" y1="10" x2="200" y2="390" stroke="#ff650f" strokeWidth="3" />
    </svg>
  );
}

/** Full-screen opening: one plain sentence on the left, the 3D structure filling the right. */
export function HomeHero() {
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const progress = useRef(0);

  // How far the visitor has scrolled past the hero, 0..1, written to a ref (no re-renders).
  useEffect(() => {
    const onScroll = () => {
      progress.current = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section data-theme="night" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col overflow-hidden pt-16 lg:pt-[66px]">
      {/* the structure: a square above the text on mobile, the right half of the screen on desktop */}
      <div
        ref={gateRef}
        className="wipe-in relative mx-auto aspect-square w-full max-w-[560px] lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:aspect-auto lg:w-[52%] lg:max-w-none"
        style={{ ["--d" as string]: "150ms" }}
        aria-hidden={!gate.mount}
      >
        {gate.mount ? (
          <StructureScene progress={progress} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
        ) : (
          <StructureDrawing />
        )}
      </div>

      <div className="container-x relative flex flex-1 flex-col justify-end pb-10 pt-4 lg:pb-14">
        <h1
          id="hero-title"
          className="display text-[clamp(2.75rem,6.4vw,6.25rem)] leading-[0.9] tracking-[-0.06em]"
          data-reveal="split"
          style={{ ["--reveal-delay" as string]: "120ms" }}
        >
          <span className="block">
            <Split>We design brands,</Split>
          </span>
          <span className="block">
            <Split offset={3}>build websites</Split>
          </span>
          <span className="block text-accent">
            <Split offset={5}>and automate</Split>
          </span>
          <span className="block text-accent">
            <Split offset={7}>the rest.</Split>
          </span>
        </h1>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-8 border-t border-line pt-6 lg:mt-14">
          <p className="hero-rise max-w-[34ch] text-[17px] leading-[1.5] text-mute" style={{ ["--d" as string]: "420ms" }}>
            A design studio and an AI lab, working as one team.
          </p>
          <div className="hero-rise flex flex-wrap gap-2" style={{ ["--d" as string]: "500ms" }}>
            <Link href="/contact" className="btn btn-accent">
              Start a project
            </Link>
            <Link href="/works" className="btn btn-ghost">
              See the work
            </Link>
          </div>
          <p className="label hero-rise hidden lg:block" style={{ ["--d" as string]: "580ms" }}>
            {site.location}
          </p>
        </div>
      </div>
    </section>
  );
}
