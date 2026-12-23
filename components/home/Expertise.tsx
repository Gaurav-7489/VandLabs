"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { services } from "@/lib/content";
import { MorphField } from "@/components/visual/MorphField";
import { SERVICE_SHAPE } from "@/components/services/shapes";
import { EASE, SplitHeading } from "@/components/motion";

/**
 * Screen 4. Five services and one drawing that rebuilds itself into each of them. Tabs on wide screens
 * (arrow keys move between them), an accordion on small ones. The worked demos live on the service pages.
 */
export function Expertise() {
  const [active, setActive] = useState(0);
  const [openIdx, setOpenIdx] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const s = services[active];

  const onKey = (e: KeyboardEvent) => {
    const n = services.length;
    let next = active;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (active + 1) % n;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (active - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section data-theme="night" data-scene="structure" data-ambient="0.32" aria-labelledby="expertise-title" className="py-24 md:py-36">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <SplitHeading as="h2" id="expertise-title" className="t-section max-w-[12ch]" text="Five ways we help a business grow." />
          <Link href="/services" className="text-link">
            All services <span className="arrow" aria-hidden>↗</span>
          </Link>
        </div>

        {/* wide screens: tabs and one drawing */}
        <div className="mt-16 hidden gap-[clamp(2rem,4vw,5rem)] lg:grid lg:grid-cols-12">
          <div role="tablist" aria-label="Services" aria-orientation="vertical" className="self-center lg:col-span-5" onKeyDown={onKey}>
            {services.map((x, i) => (
              <button
                key={x.slug}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`${base}-tab-${i}`}
                aria-selected={i === active}
                aria-controls={`${base}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={`group relative block w-full border-t border-line py-[1.15rem] text-left transition-colors duration-300 ${
                  i === active ? "text-fg" : "text-soft hover:text-fg"
                }`}
              >
                {/* the active rule slides between services */}
                {i === active ? (
                  <motion.span layoutId={`${base}-rule`} className="absolute -top-px left-0 h-[2px] w-full bg-fg" transition={{ duration: 0.45, ease: EASE }} aria-hidden />
                ) : null}
                <span className="block text-[clamp(1.5rem,0.9rem+1.35vw,2.25rem)] font-[560] leading-[1.08] tracking-[-0.038em]">{x.title}</span>
                <span className={`expertise-tab-body block text-[17px] leading-snug text-mute ${i === active ? "is-open" : ""}`}>
                  <span className="block overflow-hidden">
                    <span className="block max-w-[40ch] pt-2.5">{x.proposition}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${active}`} className="lg:col-span-7">
            <MorphField {...SERVICE_SHAPE[s.slug]} className="h-[min(62svh,600px)] text-fg" />
            <div className="mt-6 flex justify-end">
              <Link href={`/services/${s.slug}`} className="btn btn-ghost">
                Explore {s.short}
              </Link>
            </div>
          </div>
        </div>

        {/* small screens: accordion */}
        <div className="rows mt-10 lg:hidden">
          {services.map((x, i) => {
            const open = i === openIdx;
            return (
              <div key={x.slug}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`${base}-acc-${i}`}
                    onClick={() => setOpenIdx(open ? -1 : i)}
                    className={`flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-[1.5rem] font-[560] leading-[1.1] tracking-[-0.035em] ${open ? "text-fg" : "text-mute"}`}
                  >
                    {x.title}
                    <span className={`text-[24px] font-normal transition-transform duration-300 ${open ? "rotate-45" : ""}`} aria-hidden>
                      +
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      key="body"
                      id={`${base}-acc-${i}`}
                      className="overflow-hidden"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                    >
                      <div className="pb-6">
                        <p className="t-body text-mute">{x.proposition}</p>
                        <MorphField {...SERVICE_SHAPE[x.slug]} className="mt-4 h-[62vw] max-h-[420px] text-fg" />
                        <Link href={`/services/${x.slug}`} className="text-link mt-3">
                          Explore {x.short} <span className="arrow" aria-hidden>↗</span>
                        </Link>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
