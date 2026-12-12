"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { works } from "@/lib/content";
import { Split } from "@/components/ui/Split";

/** Real project imagery from published case studies, interleaved by project. */
function frames() {
  const published = works.filter((w) => w.published);
  const out: { src: string; alt: string; width: number; height: number; slug: string; title: string; n: number }[] = [];
  for (let i = 0; i < 4; i++) {
    for (const w of published) {
      const g = w.gallery[i];
      if (g) out.push({ ...g, slug: w.slug, title: w.title, n: out.length + 1 });
    }
  }
  return out;
}

/**
 * "In the field": a pinned horizontal reel driven by vertical scroll on large screens,
 * a swipeable strip on touch and small screens.
 */
export function FieldGallery() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const items = frames();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !section.current || !track.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth + 60;
      const tween = gsap.to(t, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            if (bar.current) bar.current.style.transform = `scaleX(${st.progress})`;
          },
        },
      });
      // each frame tilts slightly as it travels
      gsap.utils.toArray<HTMLElement>("[data-frame]", t).forEach((f) => {
        gsap.fromTo(
          f,
          { rotate: 1.5, yPercent: 4 },
          {
            rotate: -1.5,
            yPercent: -4,
            ease: "none",
            scrollTrigger: { trigger: f, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} aria-labelledby="field-title" className="relative overflow-hidden bg-ink lg:flex lg:h-svh lg:flex-col lg:justify-center">
      <div className="container-x flex items-end justify-between gap-6 pt-20 lg:pt-0">
        <h2 id="field-title" className="display text-[clamp(2.2rem,4vw,3.75rem)]" data-reveal="split">
          <span className="block">
            <Split>In the field.</Split>
          </span>
          <span className="block text-soft">
            <Split offset={3}>Real work, real places.</Split>
          </span>
        </h2>
        <p className="label hidden max-w-[28ch] text-right md:block">Scroll to move through the reel — imagery from published case studies</p>
      </div>

      <div className="mt-10 overflow-x-auto pb-6 [scrollbar-width:none] lg:mt-12 lg:overflow-visible lg:pb-0">
        <div ref={track} className="flex w-max gap-5 px-[clamp(1.25rem,2.1vw,1.875rem)] will-change-transform">
          {items.map((f) => (
            <Link
              key={f.src}
              href={`/works/${f.slug}`}
              className="group block w-[78vw] shrink-0 sm:w-[52vw] lg:w-[min(38vw,600px)]"
              data-cursor="view"
              data-cursor-label="Open"
            >
              <figure data-frame>
                <div className="overflow-hidden bg-ink-3">
                  <Image
                    src={f.src}
                    alt={f.alt}
                    width={f.width}
                    height={f.height}
                    loading="eager"
                    sizes="(min-width: 1024px) 38vw, 78vw"
                    className="aspect-[4/3] h-auto w-full object-cover grayscale-[35%] transition-[transform,filter] duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-hover:grayscale-0"
                  />
                </div>
                <figcaption className="mt-3 flex items-center justify-between border-t border-line pt-3">
                  <span className="mono-copy">{f.title}</span>
                  <span className="font-mono text-[12px] text-accent">{String(f.n).padStart(2, "0")}</span>
                </figcaption>
              </figure>
            </Link>
          ))}
        </div>
      </div>

      <div className="container-x mt-8 hidden lg:block" aria-hidden>
        <div className="h-px bg-line">
          <div ref={bar} className="h-px origin-left scale-x-0 bg-fg" />
        </div>
      </div>
    </section>
  );
}
