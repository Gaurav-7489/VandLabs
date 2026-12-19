"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { methodology as steps } from "@/lib/content";
import { useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { ProcessSchematic } from "@/components/ui/Schematics";
import { SectionHead } from "@/components/ui/SectionHead";
import { Marquee } from "@/components/ui/Marquee";

const MethodologyScene = dynamic(() => import("@/components/three/MethodologyScene"), { ssr: false });

/** Chapter 06: Understand, Architect, Build, Scale, as one evolving system. */
export function Methodology() {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("pinned");
  const [stageRef] = useState(() => ({ current: 0 }));
  const [active, setActive] = useState(0);
  const [gateRef, gate] = useSceneGate<HTMLDivElement>();
  const pointer = usePointer();

  // The sticky stage evolves as the step list scrolls past it (CSS sticky, no scroll hijacking).
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const target = Math.min(3, Math.max(0, (progress.current ?? 0) * 3.4 - 0.2));
      stageRef.current += (target - stageRef.current) * 0.08;
      const nearest = Math.min(3, Math.max(0, Math.round(target)));
      setActive((p) => (p === nearest ? p : nearest));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress, stageRef]);

  return (
    <section aria-labelledby="method-title" className="theme-dark pb-24 pt-20 md:pb-40 md:pt-28">
      <div className="overflow-hidden">
        <Marquee
          className="mb-14 text-[clamp(4rem,13vw,12rem)] font-semibold uppercase leading-[0.9] tracking-[-0.055em] md:mb-20"
          items={["Our approach", "Understand", "Architect", "Build", "Scale"]}
          speed={0.8}
        />
      </div>
      <div className="container-x">
        <SectionHead
          index="05"
          label="Our approach"
          id="method-title"
          title="One system,"
          sub="evolving with every stage."
          action={{ href: "/contact", label: "Start a project" }}
          aside="The work moves from understanding to scale in a deliberate order. Each stage gives the next one something solid to build on."
        >
          Every engagement starts with how the business works, not with screens.
        </SectionHead>

        <div ref={trackRef} className="mt-16 grid gap-12 md:mt-28 lg:grid-cols-12 lg:gap-x-12">
          <ol className="flex flex-col lg:col-span-5">
            {steps.map((s, i) => (
              <li
                key={s.index}
                className={`relative border-t border-line py-8 transition-opacity duration-700 lg:flex lg:min-h-[62svh] lg:flex-col lg:py-10 ${
                  i === active ? "is-active" : "lg:opacity-40"
                }`}
                data-reveal
              >
                <span className="gline !top-[-1px] !bottom-auto" aria-hidden />
                <p className="flex items-center gap-4">
                  <span className="font-mono text-[13px] text-accent">{s.index}</span>
                  <span className={`ml-auto size-2 transition-colors duration-500 ${i === active ? "bg-accent" : "bg-line-2"}`} aria-hidden />
                </p>
                <h3 className="display mt-6 text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] tracking-[-0.055em]">{s.title}</h3>
                <p className="mt-6 max-w-[44ch] text-[16px] leading-[1.6] text-mute">{s.body}</p>
                <p className="label mt-6 text-accent lg:mt-auto lg:pt-8">{s.state}</p>
              </li>
            ))}
          </ol>

          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-[calc(66px+1.5rem)]">
              <div ref={gateRef} className="stage aspect-[4/3.4] w-full border border-line lg:aspect-auto lg:h-[calc(100svh-66px-3rem)]">
                {gate.mount ? (
                  <MethodologyScene stage={stageRef} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
                ) : (
                  <ProcessSchematic step={active} className="absolute inset-0 m-auto h-3/4 w-3/4" />
                )}
                <div className="absolute inset-x-0 top-0 flex justify-between p-4 md:p-5">
                  <p className="label text-[#a3a19b]">
                    <span className="text-[#f4f2ed]">{steps[active].index}</span> / {steps[active].title}
                  </p>
                  <p className="label text-accent">{steps[active].state}</p>
                </div>
                <div className="absolute inset-x-4 bottom-4 grid grid-cols-4 gap-1 md:inset-x-5 md:bottom-5" aria-hidden>
                  {steps.map((s, i) => (
                    <span key={s.index} className={`h-[3px] transition-colors duration-500 ${i <= active ? "bg-accent" : "bg-[#2a2a2a]"}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
