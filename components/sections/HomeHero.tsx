"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { Scramble } from "@/components/ui/Scramble";
import { Marquee } from "@/components/ui/Marquee";
import { services, site } from "@/lib/content";
import { Split } from "@/components/ui/Split";

const StructureScene = dynamic(() => import("@/components/three/StructureScene"), { ssr: false });

/** Static drawing shown before WebGL is confirmed, and instead of it when WebGL is unavailable. */
function StructureDrawing() {
  return (
    <svg viewBox="0 0 400 400" className="absolute left-1/2 top-1/2 w-[72%] max-w-[520px] -translate-x-1/2 -translate-y-1/2" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.2">
        <rect x="70" y="70" width="260" height="260" transform="rotate(8 200 200)" />
        <rect x="108" y="108" width="184" height="184" transform="rotate(-14 200 200)" />
        <rect x="142" y="142" width="116" height="116" transform="rotate(45 200 200)" />
        <rect x="186" y="186" width="28" height="28" fill="currentColor" />
      </g>
      <line x1="200" y1="10" x2="200" y2="390" stroke="#ff650f" strokeWidth="3" />
      <g stroke="currentColor" strokeOpacity=".25">
        <line x1="0" y1="200" x2="400" y2="200" />
      </g>
    </svg>
  );
}

/** Chapter 01: the headline is the hero; the structure and the studio's disciplines frame it. */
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
  }, [progress]);

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pt-16 lg:pt-[66px]">
      {/* architectural column lines */}
      <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden>
        <div className="container-x relative h-full">
          <div className="arch-cols absolute inset-y-0 left-[clamp(1.25rem,2.4vw,2.25rem)] right-[clamp(1.25rem,2.4vw,2.25rem)] border-r border-line" />
        </div>
      </div>

      <div className="container-x relative">
        {/* technical header row */}
        <div className="grid grid-cols-2 gap-6 border-b border-line py-4 md:grid-cols-12">
          <p className="mono-copy hero-rise flex flex-col md:col-span-4" style={{ ["--d" as string]: "60ms" }}>
            <Scramble text="Studio & Intelligence" delay={300} />
            <span className="text-mute">
              <Scramble text="Digital systems lab" delay={420} />
            </span>
          </p>
          <p className="mono-copy hero-rise hidden text-mute md:col-span-4 md:block" style={{ ["--d" as string]: "100ms" }}>
            <Scramble text={site.location} delay={520} />
          </p>
          <p className="label hero-rise text-right md:col-span-4" style={{ ["--d" as string]: "140ms" }}>
            [ 01 ] Index
          </p>
        </div>

        <div className="grid gap-y-8 pb-8 pt-10 md:pt-12 lg:min-h-[calc(100svh-66px-73px-118px)] lg:grid-cols-12 lg:gap-x-6 lg:pb-14">
          {/* headline: the primary element */}
          <div className="relative z-10 flex flex-col lg:col-span-7">
            <h1
              id="hero-title"
              className="display text-[clamp(2.9rem,6.3vw,6.6rem)] leading-[0.9] tracking-[-0.06em]"
              data-reveal="split"
              style={{ ["--reveal-delay" as string]: "120ms" }}
            >
              <span className="block">
                <Split>Building systems</Split>
              </span>
              <span className="block">
                <Split offset={2}>that think. Adapt.</Split>
              </span>
              <span className="block text-accent">
                <Split offset={5}>Engineer the future.</Split>
              </span>
            </h1>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:mt-auto lg:pt-12">
              <p className="hero-rise max-w-[44ch] text-[17px] leading-[1.55] text-fg" style={{ ["--d" as string]: "420ms" }}>
                VandLabs combines strategy, design, engineering and artificial intelligence to create digital ecosystems
                that move businesses forward.
              </p>
              <div className="hero-rise flex flex-wrap items-start gap-2 sm:justify-end lg:justify-start" style={{ ["--d" as string]: "500ms" }}>
                <Link href="/contact" className="btn btn-accent">
                  Start a project
                </Link>
                <Link href="/works" className="btn btn-ghost">
                  Explore our work
                </Link>
              </div>
            </div>
          </div>

          {/* the structure */}
          <div className="relative lg:col-span-5">
            <div
              ref={gateRef}
              className="wipe-in relative aspect-square w-full border border-line bg-ink-2 lg:absolute lg:inset-0 lg:aspect-auto"
              style={{ ["--d" as string]: "200ms" }}
              aria-hidden={!gate.mount}
            >
              {gate.mount ? (
                <StructureScene progress={progress} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
              ) : (
                <StructureDrawing />
              )}
              {/* corner annotations */}
              <span className="fig absolute left-3 top-3">Fig. 01 — The core</span>
              <span className="fig absolute right-3 top-3">Studio / Intelligence</span>
              <span className="fig absolute bottom-3 left-3">Real-time WebGL</span>
              <span className="absolute bottom-3 right-3 size-2 bg-accent" />
            </div>
          </div>
        </div>

        {/* what VandLabs does, in the first viewport */}
        <div className="grid border-t border-line md:grid-cols-12">
          <p className="mono-copy plus-copy hero-rise py-5 md:col-span-5 md:border-r md:border-line md:pr-8" style={{ ["--d" as string]: "560ms" }}>
            <Scramble
              delay={900}
              text="Systems that think, adapt and engineer the future — brands, platforms and intelligent automation for ambitious businesses."
            />
          </p>
          <ul className="grid grid-cols-2 md:col-span-7 md:grid-cols-4">
            {services.map((s, i) => (
              <li key={s.slug} className="border-t border-line md:border-l md:border-t-0 first:md:border-l-0">
                <Link
                  href={`/services/${s.slug}`}
                  className="group row-fill flex h-full flex-col justify-between gap-6 px-0 py-5 md:px-5"
                >
                  <span className="label">0{i + 1}</span>
                  <span className="text-[15px] font-medium leading-tight tracking-[-0.02em]">
                    {s.title}
                    <span className="ml-1 inline-block text-accent transition-transform duration-500 group-hover:translate-x-1" aria-hidden>
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-y border-line bg-fg text-ink">
        <Marquee
          className="py-4 text-[clamp(2.25rem,6vw,5.5rem)] font-semibold uppercase leading-[1] tracking-[-0.05em]"
          items={["Strategy", "Design", "Engineering", "Intelligence", "Automation"]}
        />
      </div>
    </section>
  );
}
