"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { services } from "@/lib/content";
import { MorphField } from "@/components/visual/MorphField";
import { SERVICE_SHAPE } from "@/components/services/shapes";
import { useReducedMotion, useScrollProgress } from "@/lib/hooks";
import { EASE, SplitHeading } from "@/components/motion";

/** Screens of scrolling each service holds for on wide screens. */
const HOLD = 0.75;

/**
 * Screen 4. Five services and one large drawing that rebuilds itself into each of them. On wide screens
 * the scene stays put and scrolling moves through the five; the list is also a set of tabs (click, or
 * the arrow keys), which scroll to their place. An accordion on small screens. The worked demos live on
 * the service pages.
 */
export function Expertise() {
  const [active, setActive] = useState(0);
  const [openIdx, setOpenIdx] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const rule = useRef<HTMLDivElement>(null);
  const [track, progress] = useScrollProgress<HTMLDivElement>("pinned");
  const reduced = useReducedMotion();
  const n = services.length;
  const s = services[active];

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const at = Math.min(n - 0.001, (progress.current ?? 0) * n);
      setActive(Math.floor(at));
      rule.current?.style.setProperty("--through", (at % 1).toFixed(3));
    };
    // a frame after useScrollProgress has written its value
    const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = requestAnimationFrame(read); }); };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      window.removeEventListener("scroll", ask);
      cancelAnimationFrame(raf);
    };
  }, [n, progress, reduced]);

  /** Choosing a service goes to its place in the scroll, so the page and the list never disagree. */
  const choose = (i: number) => {
    const el = track.current;
    if (reduced || !el) {
      setActive(i);
      return;
    }
    const range = el.offsetHeight - window.innerHeight;
    const y = el.getBoundingClientRect().top + window.scrollY + (range * (i + 0.4)) / n;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const onKey = (e: KeyboardEvent) => {
    let next = active;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (active + 1) % n;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (active - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    choose(next);
    tabs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <section data-theme="night" data-scene="structure" data-ambient="0.32" aria-labelledby="expertise-title" className="py-24 md:py-36 lg:py-0">
      <div ref={track} className="expertise-track" style={{ ["--track" as string]: `${(1 + n * HOLD) * 100}svh` }}>
        <div className="expertise-screen container-x">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 lg:pb-3 lg:pt-[max(4.75rem,10svh)]">
            <SplitHeading as="h2" id="expertise-title" className="t-section max-w-[12ch] lg:max-w-none lg:!text-[clamp(2.25rem,1rem+2.6vw,4.25rem)]" text="Five ways we help a business grow." />
            <Link href="/services" className="text-link">
              All services <span className="arrow" aria-hidden>↗</span>
            </Link>
          </div>

          {/* wide screens: tabs and one drawing */}
          <div data-pin={reduced ? undefined : ""} className="hidden min-h-0 flex-1 gap-[clamp(1rem,2vw,3rem)] lg:grid lg:grid-cols-12">
            <div className="self-center lg:col-span-5">
              <div ref={rule} role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKey}>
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
                    onClick={() => choose(i)}
                    className={`group relative block w-full border-t border-line py-[clamp(.6rem,1.7svh,1.15rem)] text-left transition-colors duration-300 ${
                      i === active ? "text-fg" : "text-soft hover:text-fg"
                    }`}
                  >
                    {/* the rule fills as the page moves through the service */}
                    {i === active ? <span className="expertise-rule" aria-hidden /> : null}
                    <span className="block text-[clamp(1.2rem,min(0.9rem+1.35vw,3.6svh),2.25rem)] font-[560] leading-[1.08] tracking-[-0.038em]">{x.title}</span>
                    <span className={`expertise-tab-body block text-[17px] leading-snug text-mute ${i === active ? "is-open" : ""}`}>
                      <span className="block overflow-hidden">
                        <span className="block max-w-[40ch] pt-2.5">{x.proposition}</span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <Link href={`/services/${s.slug}`} className="btn btn-ghost mt-7">
                Explore {s.short}
              </Link>
            </div>

            <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${active}`} className="-mr-[3vw] min-h-0 lg:col-span-7">
              <MorphField {...SERVICE_SHAPE[s.slug]} className="h-full text-fg" />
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
      </div>
    </section>
  );
}
