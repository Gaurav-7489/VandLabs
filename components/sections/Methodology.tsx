"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { methodology as steps } from "@/lib/content";
import { useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { ProcessSchematic } from "@/components/ui/Schematics";
import { SectionHead } from "@/components/ui/SectionHead";

const MethodologyScene = dynamic(() => import("@/components/three/MethodologyScene"), { ssr: false });

/** Chapter 06: Understand, Architect, Build, Scale, as one evolving system. */
export function Methodology() {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("pinned");
  const [stageRef] = useState(() => ({ current: 0 }));
  const [active, setActive] = useState(0);
  const [gateRef, gate] = useSceneGate<HTMLDivElement>();
  const pointer = usePointer();

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const target = Math.min(3, Math.max(0, (progress.current ?? 0) * 4.2 - 0.3));
      stageRef.current += (target - stageRef.current) * 0.1;
      const nearest = Math.min(3, Math.floor(target + 0.35));
      setActive((p) => (p === nearest ? p : nearest));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress, stageRef]);

  return (
    <section aria-labelledby="method-title" className="relative border-t border-line bg-ink py-28 md:py-40">
      <div className="container-x">
        <SectionHead index="06" label="Methodology" id="method-title" title="One system, evolving with every stage.">
          The work moves from understanding to scale in a deliberate order. Each stage gives the next one something
          solid to build on.
        </SectionHead>
      </div>

      <div ref={trackRef} className="container-x relative mt-16 grid gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-12">
        <div className="sticky top-16 z-20 self-start bg-ink pb-4 lg:top-0 lg:z-0 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:bg-transparent lg:pb-0">
          <div ref={gateRef} className="flex h-[46svh] items-center lg:h-svh">
            <div className="corner relative h-full w-full overflow-hidden border border-line bg-ink-2 lg:h-[72svh]">
              {gate.mount ? (
                <MethodologyScene stage={stageRef} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
              ) : (
                <ProcessSchematic step={active} className="absolute inset-0 m-auto h-3/4 w-3/4" />
              )}
              <div className="absolute inset-x-0 top-0 flex justify-between p-5">
                <p className="label">
                  <span className="text-fg">{steps[active].index}</span> / {steps[active].title}
                </p>
                <p className="label text-cyan">{steps[active].state}</p>
              </div>
              <div className="absolute inset-x-5 bottom-5 h-px bg-line" aria-hidden>
                <div className="h-px bg-cyan transition-[width] duration-700" style={{ width: `${((active + 1) / 4) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        <ol className="relative z-0 lg:z-10 lg:col-span-5 lg:row-start-1">
          {steps.map((s, i) => (
            <li key={s.index} className="flex min-h-[60svh] items-end pb-[6svh] lg:min-h-svh lg:items-center lg:pb-0">
              <article
                className={`w-full border-t border-line bg-ink/90 py-8 transition-opacity duration-700 lg:bg-transparent ${i === active ? "" : "opacity-40"}`}
              >
                <p className="label mb-6 flex items-center gap-3">
                  <span className="text-fg">{s.index}</span>
                  <span className="h-px w-6 bg-line-2" aria-hidden />
                  {s.state}
                </p>
                <h3 className="display text-[clamp(2.6rem,5vw,4.75rem)]">{s.title}</h3>
                <p className="mt-6 max-w-md text-[16px] leading-relaxed text-mute">{s.body}</p>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
