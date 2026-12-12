"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { CoreSchematic } from "@/components/ui/Schematics";
import { LiveWordmark } from "@/components/ui/LiveWordmark";
import { Scramble } from "@/components/ui/Scramble";
import { Marquee } from "@/components/ui/Marquee";
import { services, site } from "@/lib/content";
import { Split } from "@/components/ui/Split";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

/** Chapter 01: wordmark, statement and the intelligence core in a framed stage that opens on scroll. */
export function HomeHero() {
  const [stageRef, through] = useScrollProgress<HTMLDivElement>("through");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const [sceneProgress] = useState(() => ({ current: 0 }));
  const frameRef = useRef<HTMLDivElement>(null);

  // The stage widens to full bleed as it enters, and the core opens as it passes.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const p = through.current ?? 0;
      sceneProgress.current = Math.min(1, Math.max(0, (p - 0.18) * 1.15));
      const open = Math.min(1, Math.max(0, p / 0.42));
      const e = 1 - Math.pow(1 - open, 3);
      if (frameRef.current) frameRef.current.style.clipPath = `inset(0 ${(1 - e) * 7}% 0 ${(1 - e) * 7}%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [through, sceneProgress]);

  return (
    <section aria-labelledby="hero-title" className="relative pt-[66px]">
      <div className="container-x">
        <LiveWordmark className="wipe-in mt-8 block w-full text-fg md:mt-10" />

        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-12">
          <p className="mono-copy hero-rise flex flex-col md:col-span-4" style={{ ["--d" as string]: "120ms" }}>
            <Scramble text="Studio & Intelligence" delay={500} />
            <Scramble text="Digital systems lab" delay={650} />
            <Scramble text={site.location} delay={800} />
          </p>
          <p className="mono-copy plus-copy hero-rise max-w-[44ch] md:col-span-4" style={{ ["--d" as string]: "180ms" }}>
            <Scramble
              delay={700}
              text="Systems that think, adapt and engineer the future — brands, platforms and intelligent automation for ambitious businesses."
            />
          </p>
          <ul className="mono-copy hero-rise md:col-span-4" style={{ ["--d" as string]: "240ms" }}>
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="link-underline">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-20 grid gap-10 md:mt-28 lg:grid-cols-12 lg:items-end">
          <h1 id="hero-title" className="display text-[clamp(2.5rem,4.5vw,4.5rem)] lg:col-span-8" data-reveal="split" style={{ ["--reveal-delay" as string]: "350ms" }}>
            <span className="block">
              <Split>Building systems that think.</Split>
            </span>
            <span className="block">
              <Split offset={4}>Adapt.</Split>{" "}
              <span className="text-soft">
                <Split offset={5}>Engineer the future.</Split>
              </span>
            </span>
          </h1>
          <div className="hero-rise lg:col-span-4 lg:col-start-9 lg:pb-1.5" style={{ ["--d" as string]: "340ms" }}>
            <p className="max-w-[46ch] text-[16px] leading-[1.6] text-mute">
              VandLabs combines strategy, design, engineering and artificial intelligence to create digital ecosystems
              that move businesses forward.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Link href="/works" className="btn btn-primary">
                Explore our work
              </Link>
              <Link href="/contact" className="btn btn-accent">
                Start a project
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div ref={stageRef} className="container-x mt-14 md:mt-16">
        <div ref={frameRef} className="stage h-[min(82svh,860px)] min-h-[440px] will-change-[clip-path]">
          <div ref={gateRef} className="absolute inset-0" aria-hidden={!gate.mount}>
            {gate.mount ? (
              <HeroScene progress={sceneProgress} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} framed />
            ) : (
              <CoreSchematic className="absolute left-1/2 top-1/2 w-[min(90%,760px)] -translate-x-1/2 -translate-y-1/2 opacity-80" />
            )}
          </div>
          <p className="mono-copy absolute bottom-5 left-5 flex items-center gap-2.5 bg-ink px-3 py-2 md:bottom-6 md:left-6">
            <span className="size-2 rounded-full bg-accent/40" aria-hidden />
            Studio &amp; Intelligence — The core
          </p>
          <p className="label absolute right-5 top-5 hidden text-white/60 md:right-6 md:top-6 md:block">Real-time WebGL</p>
        </div>
      </div>

      <Marquee
        className="mt-16 text-[clamp(3.5rem,11vw,10rem)] font-medium leading-[1] tracking-[-0.05em] md:mt-24"
        items={["Strategy", "Design", "Engineering", "Intelligence", "Automation"]}
      />
    </section>
  );
}
