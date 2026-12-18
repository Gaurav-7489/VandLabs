"use client";

import { useEffect, useRef, useState } from "react";
import { methodology as steps } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Split } from "@/components/ui/Split";
import { ProcessSchematic } from "@/components/ui/Schematics";
import { Odometer } from "@/components/ui/Odometer";

/**
 * How an engagement runs, told as a story scroll. On desktop one drawing stays beside the steps and changes as each step
 * reaches the middle of the screen: scattered points, a grid, an assembled block, a repeated system.
 * Scrolling stays natural (CSS sticky, no pinning or hijacking).
 */
export function Process() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section data-theme="cobalt" aria-labelledby="process-title" className="py-14 md:py-24">
      <div className="container-x">
        <Eyebrow label="How we work" />
        <h2 id="process-title" className="display mt-10 max-w-[14ch] text-[clamp(2.6rem,6.4vw,6.25rem)] leading-[0.92] tracking-[-0.058em] md:mt-12" data-reveal="split">
          <Split>From scattered parts to a working system.</Split>
        </h2>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:gap-6">
          <ol className="lg:col-span-5">
            {steps.map((s, i) => (
              <li
                key={s.index}
                ref={(el) => {
                  items.current[i] = el;
                }}
                data-step={i}
                // the step being read is lit; the others dim as whole groups
                className={`story-step border-t border-line py-8 lg:flex lg:min-h-[42svh] lg:flex-col lg:justify-center lg:py-10 ${i === active ? "is-current" : ""}`}
              >
                <p className="font-mono text-[13px] text-accent">{s.index}</p>
                <h3 className="mt-3 text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-none tracking-[-0.05em]">{s.title}</h3>
                <p className="mt-4 max-w-[42ch] text-[16px] leading-[1.6] text-mute">{s.body}</p>
                {/* phones: each step carries its own drawing */}
                <div className="stage mt-6 aspect-[16/10] md:aspect-[21/9] lg:hidden" aria-hidden>
                  <ProcessSchematic step={i} className="absolute inset-0 m-auto h-[80%] w-[80%]" />
                </div>
              </li>
            ))}
          </ol>

          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-24">
              <div className="stage aspect-square max-h-[calc(100svh-8rem)] w-full" aria-hidden>
                {steps.map((s, i) => (
                  <div
                    key={s.index}
                    // the outgoing drawing leaves before the next arrives, so two never overlap mid-fade
                    className={`absolute inset-0 transition-[opacity,transform] ease-[var(--ease-out-expo)] ${
                      i === active
                        ? "scale-100 opacity-100 delay-200 duration-[900ms]"
                        : `${i < active ? "scale-[1.06]" : "scale-[0.94]"} opacity-0 delay-0 duration-200`
                    }`}
                  >
                    <ProcessSchematic step={i} className="absolute inset-0 m-auto h-[72%] w-[72%]" />
                  </div>
                ))}
                <div className="absolute inset-x-5 bottom-5 grid grid-cols-4 gap-1">
                  {steps.map((s, i) => (
                    <span key={s.index} className={`h-[3px] transition-colors duration-500 ${i <= active ? "bg-accent" : "bg-line-2"}`} />
                  ))}
                </div>
                {/* the counter rolls like an odometer to the step being read */}
                <div className="absolute left-5 top-5 flex flex-col gap-3">
                  <p className="display text-[clamp(3rem,5.4vw,5.25rem)] leading-[0.85] tracking-[-0.06em]">
                    <Odometer value={steps[active].index} />
                    <span className="text-soft"> / {steps[steps.length - 1].index}</span>
                  </p>
                  <p className="label">{steps[active].state}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
