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
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("through");
  const [stageRef] = useState(() => ({ current: 0 }));
  const [active, setActive] = useState(0);
  const [gateRef, gate] = useSceneGate<HTMLDivElement>();
  const pointer = usePointer();

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const target = Math.min(3, Math.max(0, ((progress.current ?? 0) - 0.22) / 0.5) * 3);
      stageRef.current += (target - stageRef.current) * 0.08;
      const nearest = Math.min(3, Math.floor(target + 0.35));
      setActive((p) => (p === nearest ? p : nearest));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress, stageRef]);

  return (
    <section aria-labelledby="method-title" className="theme-dark overflow-hidden pb-24 pt-16 md:pb-36 md:pt-20">
      <Marquee
        className="mb-16 text-[clamp(4rem,13vw,12rem)] font-semibold uppercase leading-[0.9] tracking-[-0.055em] md:mb-24"
        items={["Our approach", "Understand", "Architect", "Build", "Scale"]}
        speed={0.8}
      />
      <div className="container-x">
        <SectionHead
          label="Our approach"
          id="method-title"
          title="One system,"
          sub="evolving with every stage."
          action={{ href: "/contact", label: "Start a project" }}
          aside="The work moves from understanding to scale in a deliberate order. Each stage gives the next one something solid to build on."
        >
          Every engagement starts with how the business works, not with screens.
        </SectionHead>

        <ol className="mt-16 grid gap-x-5 gap-y-10 sm:grid-cols-2 md:mt-24 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li
              key={s.index}
              className={`relative border-t border-line pt-4 transition-opacity duration-700 ${i === active ? "is-active" : "lg:opacity-55"}`}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
            >
              <span className="gline !top-[-1px] !bottom-auto" aria-hidden />
              <p className="flex items-center gap-3">
                <span className="font-mono text-[13px] text-accent">{s.index}</span>
                <span className="text-[17px] font-medium tracking-[-0.02em]">{s.title}</span>
                <span className={`ml-auto size-1.5 transition-colors duration-500 ${i === active ? "bg-accent" : "bg-line-2"}`} aria-hidden />
              </p>
              <p className="mt-5 text-[15px] leading-[1.6] text-mute">{s.body}</p>
            </li>
          ))}
        </ol>

        <div ref={trackRef} className="mt-16 md:mt-20">
          <div ref={gateRef} className="stage h-[min(72svh,720px)] min-h-[380px]">
            {gate.mount ? (
              <MethodologyScene stage={stageRef} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
            ) : (
              <ProcessSchematic step={active} className="absolute inset-0 m-auto h-3/4 w-3/4" />
            )}
            <div className="absolute inset-x-0 top-0 flex justify-between p-5 md:p-6">
              <p className="label text-white/70">
                <span className="text-white">{steps[active].index}</span> / {steps[active].title}
              </p>
              <p className="label text-accent">{steps[active].state}</p>
            </div>
            <div className="absolute inset-x-5 bottom-5 h-px bg-white/15 md:inset-x-6 md:bottom-6" aria-hidden>
              <div className="h-px bg-accent transition-[width] duration-700" style={{ width: `${((active + 1) / 4) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
