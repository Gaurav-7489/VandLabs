"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/content";
import { ServiceSchematic } from "@/components/ui/Schematics";

/** Capabilities as a horizontal track, pinned and scrubbed by vertical scroll on desktop. */
export function Capabilities() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
      // cards lean into the motion
      const cards = gsap.utils.toArray<HTMLElement>("[data-cap]", el);
      cards.forEach((c) => {
        gsap.fromTo(
          c,
          { rotateY: -14, opacity: 0.35 },
          {
            rotateY: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: c, containerAnimation: tween, start: "left 95%", end: "left 45%", scrub: true },
          },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    // GSAP wraps the pinned section in a spacer; this outer div keeps React's DOM ownership intact.
    <div>
    <section ref={section} data-scene="rings brand alpha=0.45 scale=1.3" aria-labelledby="caps-title" className="relative overflow-hidden lg:h-svh">
      <div ref={track} className="flex flex-col gap-4 px-[var(--pad)] py-24 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-6 lg:py-0" style={{ perspective: "1400px" }}>
        <div className="flex shrink-0 flex-col justify-center lg:w-[36vw] lg:pr-10">
          <p className="dot-label mb-6">What we do</p>
          <h2 id="caps-title" className="display text-[clamp(2.6rem,5.4vw,5.6rem)]">
            Four capabilities, <em className="text-mute">engineered as one.</em>
          </h2>
          <p className="mt-6 max-w-md text-[16px] leading-relaxed text-mute">
            We start with the business problem, then bring in the disciplines needed to solve it.
          </p>
          <Link href="/services" className="btn btn-ghost mt-10 self-start">
            All services <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>

        {services.map((s, i) => (
          <Link
            key={s.slug}
            href={`/services/${s.slug}`}
            data-cap
            data-spot
            data-cursor="view"
            data-cursor-label="Open"
            className={`panel group flex shrink-0 flex-col p-7 transition-colors duration-500 hover:border-line-2 md:p-9 lg:h-[72vh] lg:w-[min(31rem,34vw)] ${s.division === "studio" ? "theme-studio" : "theme-intel"}`}
          >
            <span className="flex items-center justify-between">
              <span className="font-mono text-[12px] text-accent">{s.index} / 04</span>
              <span className="label">{s.division === "studio" ? "Studio" : "Automotive Intelligence"}</span>
            </span>
            <span className="stage relative my-8 block aspect-[16/10] lg:my-auto">
              <ServiceSchematic index={i} className="absolute inset-0 h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110" />
            </span>
            <span className="block">
              <span className="block text-[clamp(1.7rem,2.4vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.035em]">{s.title}</span>
              <span className="mt-3 block text-[15px] leading-relaxed text-mute">{s.short}</span>
              <span className="mt-6 flex items-center justify-between border-t border-line pt-5">
                <span className="label">{s.deliverables.length} deliverables</span>
                <ArrowUpRight className="size-5 text-mute transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
              </span>
            </span>
          </Link>
        ))}
        <div className="hidden w-[10vw] shrink-0 lg:block" aria-hidden />
      </div>
      <div className="absolute inset-x-[var(--pad)] bottom-8 hidden h-px bg-line lg:block" aria-hidden>
        <div ref={bar} className="h-px origin-left scale-x-0 bg-fg" />
      </div>
    </section>
    </div>
  );
}
