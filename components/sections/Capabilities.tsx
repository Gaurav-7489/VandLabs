"use client";

import Link from "next/link";
import { useState } from "react";
import { services } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";
import { ServiceSchematic } from "@/components/ui/Schematics";

function Visual({ index, label, className = "" }: { index: number; label: string; className?: string }) {
  return (
    <div className={`stage ${className}`}>
      {services.map((s, i) => (
        <div
          key={s.slug}
          className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] ${
            i === index ? "scale-100 opacity-100" : "scale-[0.96] opacity-0"
          }`}
          aria-hidden
        >
          <ServiceSchematic index={i} className="absolute inset-0 m-auto w-[82%]" />
        </div>
      ))}
      <span className="fig absolute left-4 top-4 text-[#a3a19b]">Fig. {services[index].index}</span>
      <span className="fig absolute bottom-4 left-4 text-[#a3a19b]">{label}</span>
      <span className="absolute right-4 top-4 size-2 bg-accent" aria-hidden />
    </div>
  );
}

/** Chapter 04: the four capabilities as a numbered, expandable index with a visual per capability. */
export function Capabilities() {
  const [open, setOpen] = useState(0);
  const current = services[open] ?? services[0];

  return (
    <section aria-labelledby="capabilities-title" className="py-24 md:py-40 lg:py-48">
      <div className="container-x">
        <SectionHead
          index="04"
          label="Capabilities"
          id="capabilities-title"
          title="Four disciplines."
          sub="One connected system."
          action={{ href: "/services", label: "Discover our services", variant: "primary" }}
        >
          Each capability is engineered to solve an operational problem, not to decorate one.
        </SectionHead>

        <div className="mt-16 grid gap-12 md:mt-28 lg:grid-cols-12 lg:gap-x-12">
          <ol className="border-t border-line lg:col-span-7">
            {services.map((s, i) => {
              const isOpen = open === i;
              return (
                <li
                  key={s.slug}
                  className={`group relative border-b border-line ${isOpen ? "is-active" : ""}`}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}
                >
                  <h3>
                    <button
                      type="button"
                      id={`cap-btn-${s.slug}`}
                      aria-expanded={isOpen}
                      aria-controls={`cap-panel-${s.slug}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setOpen(i)}
                      className="row-fill grid w-full grid-cols-[3rem_1fr_auto] items-baseline gap-x-4 py-6 text-left md:grid-cols-[4.5rem_1fr_auto] md:py-8"
                    >
                      <span className={`font-mono text-[13px] transition-colors duration-300 ${isOpen ? "text-accent" : "text-mute"}`}>{s.index}</span>
                      <span
                        className={`text-[clamp(1.75rem,3.4vw,3.25rem)] font-semibold leading-[1] tracking-[-0.05em] transition-[transform,color] duration-700 ease-[var(--ease-out-expo)] ${
                          isOpen ? "translate-x-2 text-fg" : "text-soft group-hover:text-fg"
                        }`}
                      >
                        {s.title}
                      </span>
                      <span className="relative size-4 shrink-0 self-center" aria-hidden>
                        <span className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-fg" />
                        <span
                          className={`absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-fg transition-transform duration-500 ${isOpen ? "scale-y-0" : ""}`}
                        />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`cap-panel-${s.slug}`}
                    role="region"
                    aria-labelledby={`cap-btn-${s.slug}`}
                    className={`grid transition-[grid-template-rows] duration-700 ease-[var(--ease-out-expo)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden" inert={!isOpen || undefined}>
                      <div className="grid gap-6 pb-8 md:grid-cols-[4.5rem_1fr] md:gap-x-4">
                        <div className="md:col-start-2">
                          <p className="max-w-[56ch] text-[16px] leading-[1.6] text-fg">
                            {s.short} {s.problem}
                          </p>
                          <Visual index={i} label={s.environment.label} className="mt-6 aspect-[4/3] lg:hidden" />
                          <ul className="mt-6 flex flex-wrap gap-2">
                            {s.deliverables.map((d) => (
                              <li key={d} className="pill">
                                {d}
                              </li>
                            ))}
                          </ul>
                          <p className="mt-6 max-w-[56ch] text-[15px] leading-[1.6] text-mute">{s.intro}</p>
                          <Link href={`/services/${s.slug}`} className="btn btn-ghost mt-6">
                            Explore {s.title}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className="gline" aria-hidden />
                </li>
              );
            })}
          </ol>

          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-24">
              <Visual index={Math.max(0, open)} label={current.environment.label} className="aspect-[4/4.6]" />
              <p className="mono-copy plus-copy mt-4 max-w-[46ch] text-mute">{current.environment.meaning}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
