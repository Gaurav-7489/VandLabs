"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { divisions, services } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Split } from "@/components/ui/Split";
import { ServiceSchematic } from "@/components/ui/Schematics";

const divisionName = { studio: divisions.studio.name, intelligence: divisions.intelligence.name } as const;

/**
 * What VandLabs does: an editorial index of the four disciplines. Selecting one (click, tap or
 * arrow keys) changes the drawing beside it. Hover alone never changes the selection.
 */
export function Capabilities() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = services[active];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = services.length;
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section data-theme="teal" aria-labelledby="capabilities-title" className="py-14 md:py-24">
      <div className="container-x">
        <Eyebrow label="What we do" />
        <h2 id="capabilities-title" className="display mt-10 max-w-[14ch] text-[clamp(2.6rem,6.4vw,6.25rem)] leading-[0.92] tracking-[-0.058em] md:mt-12" data-reveal="split">
          <Split>Four disciplines, one system.</Split>
        </h2>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:gap-6">
          {/* the index */}
          <div role="tablist" aria-orientation="vertical" aria-label="Services" className="border-t border-line lg:col-span-6">
            {services.map((s, i) => {
              const on = i === active;
              return (
                <button
                  key={s.slug}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`cap-tab-${s.slug}`}
                  aria-selected={on}
                  aria-controls="cap-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className="group relative grid w-full grid-cols-[2.75rem_1fr] items-baseline gap-x-3 border-b border-line py-5 text-left md:grid-cols-[3.5rem_1fr] md:py-6"
                >
                  <span className={`font-mono text-[13px] transition-colors duration-300 ${on ? "text-accent" : "text-soft"}`}>{s.index}</span>
                  <span>
                    <span
                      className={`block text-[clamp(1.6rem,3vw,2.75rem)] font-semibold leading-[1.02] tracking-[-0.045em] transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] ${
                        on ? "translate-x-1 text-fg" : "text-soft group-hover:text-mute"
                      }`}
                    >
                      {s.title}
                    </span>
                    <span className="label mt-1.5 block">{divisionName[s.division]}</span>
                  </span>
                  {/* selection rule */}
                  <span
                    className={`absolute -bottom-px left-0 h-[2px] origin-left bg-accent transition-transform duration-700 ease-[var(--ease-out-expo)] ${on ? "scale-x-100" : "scale-x-0"}`}
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>

          {/* the selected discipline */}
          <div id="cap-panel" role="tabpanel" aria-labelledby={`cap-tab-${current.slug}`} className="lg:col-span-6">
            <div className="lg:sticky lg:top-24">
              <div className="stage aspect-[4/3]">
                {services.map((s, i) => (
                  <div
                    key={s.slug}
                    // sequential crossfade: the two drawings never overlap mid-fade
                    className={`absolute inset-0 transition-[opacity,transform] ease-[var(--ease-out-expo)] ${
                      i === active ? "scale-100 opacity-100 delay-200 duration-700" : "scale-[0.94] opacity-0 delay-0 duration-200"
                    }`}
                    aria-hidden
                  >
                    <ServiceSchematic index={i} className="absolute inset-0 m-auto w-[84%]" />
                  </div>
                ))}
              </div>
              <p className="mt-5 max-w-[46ch] text-[clamp(1.05rem,1.3vw,1.2rem)] leading-[1.5]">{current.short}</p>
              <p className="mt-2 max-w-[52ch] text-[15px] leading-[1.6] text-mute">{current.problem}</p>
              <Link href={`/services/${current.slug}`} className="btn btn-ghost mt-6">
                Explore {current.title}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
