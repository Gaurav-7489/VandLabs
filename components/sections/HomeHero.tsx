"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { CoreSchematic } from "@/components/ui/Schematics";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

/** Chapters 01 and 02 share one sticky stage: the camera travels into the core as you read. */
export function HomeHero() {
  const [sectionRef, progress] = useScrollProgress<HTMLElement>("pinned");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const fadeRef = useRef<HTMLDivElement>(null);

  // Fade the stage to ink as the chapter ends so the next section begins on a clean field.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const p = progress.current ?? 0;
      const t = Math.min(1, Math.max(0, (p - 0.86) / 0.14));
      if (fadeRef.current) fadeRef.current.style.opacity = String(t * t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  return (
    <section ref={sectionRef} aria-labelledby="hero-title" className="relative">
      <div className="pointer-events-none absolute inset-0" aria-hidden={!gate.mount}>
        <div ref={gateRef} className="sticky top-0 h-svh overflow-hidden">
          <div className="grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
          {gate.mount ? (
            <HeroScene progress={progress} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
          ) : (
            <CoreSchematic className="absolute right-[-10%] top-1/2 w-[min(110vw,820px)] -translate-y-1/2 opacity-70 max-lg:right-1/2 max-lg:top-[38%] max-lg:translate-x-1/2" />
          )}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
          {/* keeps the headline legible over the scene on narrow screens */}
          <div className="absolute inset-x-0 bottom-0 h-[68%] bg-gradient-to-t from-ink via-ink/75 to-transparent lg:hidden" />
          <div ref={fadeRef} className="absolute inset-0 bg-ink opacity-0" />
        </div>
      </div>

      <div className="relative z-10">
        {/* 01 — Hero */}
        <div className="container-x flex min-h-svh flex-col justify-end pb-[10svh] pt-36">
          <p className="label hero-rise mb-8 flex items-center gap-3" style={{ ["--d" as string]: "0ms" }}>
            <span className="inline-block size-1.5 rounded-full bg-cyan shadow-[0_0_12px_#54ddf5]" aria-hidden />
            VandLabs — Studio &amp; Intelligence
          </p>
          <h1 id="hero-title" className="display max-w-[13ch] text-[clamp(3rem,8.4vw,8.25rem)]">
            <span className="hero-rise block" style={{ ["--d" as string]: "80ms" }}>
              Building systems
            </span>
            <span className="hero-rise block" style={{ ["--d" as string]: "160ms" }}>
              that think. Adapt.
            </span>
            <span className="hero-rise block text-mute" style={{ ["--d" as string]: "240ms" }}>
              Engineer the future.
            </span>
          </h1>
          <div className="mt-10 grid gap-10 md:grid-cols-12 md:items-end">
            <p className="hero-rise max-w-md text-[17px] leading-relaxed text-mute md:col-span-5" style={{ ["--d" as string]: "340ms" }}>
              We combine strategy, design, engineering and artificial intelligence to create digital ecosystems that
              move businesses forward.
            </p>
            <div className="hero-rise flex flex-wrap gap-3 md:col-span-7 md:justify-end" style={{ ["--d" as string]: "420ms" }}>
              <Link href="/contact" className="btn btn-primary">
                Start a conversation <ArrowUpRight className="size-4" aria-hidden />
              </Link>
              <Link href="/works" className="btn btn-ghost">
                Explore our work
              </Link>
            </div>
          </div>
          <div className="mt-16 flex items-center justify-between border-t border-line pt-5">
            <a href="#infrastructure" className="label inline-flex items-center gap-2 transition-colors hover:text-fg">
              <ArrowDown className="size-3.5" aria-hidden /> Scroll to enter the core
            </a>
            <p className="label hidden sm:block">Strategy / Design / Engineering / AI</p>
          </div>
        </div>

        <div className="h-[55svh]" aria-hidden />

        {/* 02 — Designing the invisible infrastructure */}
        <div id="infrastructure" className="container-x flex min-h-svh scroll-mt-0 items-center py-24">
          <div className="max-w-3xl bg-[radial-gradient(ellipse_at_left,rgba(5,6,8,0.92)_30%,transparent_75%)] py-10 pr-16">
            <p className="label mb-8 flex items-center gap-3" data-reveal>
              <span className="text-fg">02</span>
              <span className="h-px w-8 bg-line-2" aria-hidden />
              Inside the core
            </p>
            <h2 className="display text-[clamp(2.4rem,6vw,5.5rem)]" data-reveal>
              Designing the invisible infrastructure
            </h2>
            <p className="mt-8 max-w-xl text-[clamp(1.125rem,1.6vw,1.375rem)] leading-relaxed text-fg/85" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
              Technology should not simply improve appearances. It should improve how organizations operate, make
              decisions and grow.
            </p>
            <ul className="mt-12 grid max-w-xl grid-cols-2 gap-px border border-line bg-line text-[13px] sm:grid-cols-4" data-reveal style={{ ["--reveal-delay" as string]: "200ms" }}>
              {["Operations", "Decisions", "Customers", "Growth"].map((x, i) => (
                <li key={x} className="bg-ink/90 px-4 py-4">
                  <span className="label block text-dim">0{i + 1}</span>
                  <span className="mt-2 block text-fg">{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="h-[35svh]" aria-hidden />
      </div>
    </section>
  );
}
