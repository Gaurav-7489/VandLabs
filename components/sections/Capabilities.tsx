"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/content";
import { useIsDesktop, useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { ServiceSchematic } from "@/components/ui/Schematics";
import { SectionHead } from "@/components/ui/SectionHead";

const CapabilitiesScene = dynamic(() => import("@/components/three/CapabilitiesScene"), { ssr: false });

/** Chapter 03. Desktop: a pinned environment that changes per capability. Mobile: stacked. */
export function Capabilities() {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("pinned");
  const [indexRef] = useState(() => ({ current: 0 }));
  const [activeIndex, setActiveIndex] = useState(0);
  const desktop = useIsDesktop();
  const [gateRef, gate] = useSceneGate<HTMLDivElement>();
  const pointer = usePointer();

  // Map scroll progress to a continuous capability index and mirror the nearest one in state.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const target = Math.min(3, Math.max(0, (progress.current ?? 0) * 4 - 0.5));
      indexRef.current += (target - indexRef.current) * 0.12;
      const nearest = Math.round(target);
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress, indexRef]);

  return (
    <section aria-labelledby="capabilities-title" className="relative border-t border-line bg-ink py-28 md:py-40">
      <div className="container-x">
        <SectionHead index="03" label="Capabilities" id="capabilities-title" title="Four disciplines. One connected system.">
          Each capability is engineered to solve an operational problem, not to decorate one. Together they form the
          systems your business runs on.
        </SectionHead>
      </div>

      <div ref={trackRef} className="container-x relative mt-20 lg:mt-28 lg:grid lg:grid-cols-12 lg:gap-12">
        <div className="hidden lg:col-span-7 lg:block">
          <div ref={gateRef} className="sticky top-0 flex h-svh items-center">
            <div className="corner relative h-[78svh] w-full overflow-hidden border border-line bg-ink-2">
              <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
              {gate.mount && desktop ? (
                <CapabilitiesScene index={indexRef} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
              ) : (
                <ServiceSchematic index={activeIndex} className="absolute inset-0 m-auto w-3/4 opacity-80" />
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                <p className="label">
                  <span className="text-fg">{services[activeIndex].index}</span> / {services[activeIndex].environment.label}
                </p>
                <p className="label">{services[activeIndex].division === "studio" ? "VandLabs Studio" : "VandLabs Intelligence"}</p>
              </div>
              <div className="absolute right-6 top-6 flex gap-1.5" aria-hidden>
                {services.map((s, i) => (
                  <span key={s.slug} className={`h-px w-8 transition-colors duration-500 ${i === activeIndex ? "bg-cyan" : "bg-line-2"}`} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <ol className="space-y-6 lg:col-span-5 lg:space-y-0">
          {services.map((s, i) => (
            <li key={s.slug} className="lg:flex lg:min-h-svh lg:items-center">
              <article
                className={`border border-line bg-ink-2 p-6 transition-opacity duration-700 sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 ${
                  desktop && i !== activeIndex ? "lg:opacity-35" : ""
                }`}
              >
                <div className="relative mb-8 aspect-[4/3] overflow-hidden border border-line bg-ink lg:hidden">
                  <ServiceSchematic index={i} className="absolute inset-0 h-full w-full" />
                </div>
                <p className="label mb-5 flex items-center gap-3">
                  <span className="text-fg">{s.index}</span>
                  <span className="h-px w-6 bg-line-2" aria-hidden />
                  {s.division === "studio" ? "Studio" : "Intelligence"}
                </p>
                <h3 className="display text-[clamp(2rem,3.4vw,3.25rem)]">{s.title}</h3>
                <p className="mt-5 text-[17px] leading-relaxed text-fg/85">{s.short}</p>
                <p className="mt-4 text-[15px] leading-relaxed text-mute">{s.problem}</p>
                <ul className="mt-7 flex flex-wrap gap-2">
                  {s.deliverables.slice(0, 4).map((d) => (
                    <li key={d} className="border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-mute">
                      {d}
                    </li>
                  ))}
                </ul>
                <p className="mt-7 border-l border-cyan/60 pl-4 text-[13px] leading-relaxed text-mute">
                  <span className="label mb-1 block text-cyan">Environment — {s.environment.label}</span>
                  {s.environment.meaning}
                </p>
                <Link href={`/services/${s.slug}`} className="mt-8 inline-flex items-center gap-2 text-[15px] text-fg link-underline">
                  Explore {s.title} <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
