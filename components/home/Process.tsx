"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { methodology } from "@/lib/content";
import { Reveal, SplitHeading } from "@/components/motion";

const photographs = [
  { src: "/images/process/understand.webp", alt: "Workshop participants mapping ideas with sticky notes" },
  { src: "/images/process/design.webp", alt: "Designer sketching a mobile interface prototype on paper" },
  { src: "/images/process/build.webp", alt: "Developer reviewing software code on a laptop" },
  { src: "/images/process/scale.webp", alt: "Analytics dashboard displaying website performance" },
];

export function Process() {
  const rail = useRef<HTMLOListElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const linked = useRef(false);
  const pinTop = 84;
  const [scrollLinked, setScrollLinked] = useState(false);
  const [position, setPosition] = useState({ start: true, end: false, progress: 0 });

  const sync = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = Math.max(0, el.scrollLeft);
    setPosition({ start: left <= 3, end: max - left <= 3, progress: max ? Math.min(left / max, 1) : 1 });
  }, []);

  useEffect(() => {
    const el = rail.current;
    const runway = track.current;
    const panel = deck.current;
    if (!el || !runway || !panel) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!linked.current) return;
      const distance = Math.max(0, el.scrollWidth - el.clientWidth);
      const travelled = Math.max(0, Math.min(distance, pinTop - runway.getBoundingClientRect().top));
      // Native vertical movement drives the horizontal track without intercepting wheel or touch.
      if (Math.abs(el.scrollLeft - travelled) > 0.5) el.scrollLeft = travelled;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const measure = () => {
      const distance = Math.max(0, el.scrollWidth - el.clientWidth);
      const height = panel.offsetHeight;
      const enable = !media.matches && distance > 0 && height + pinTop + 12 <= window.innerHeight;
      linked.current = enable;
      setScrollLinked(enable);
      runway.dataset.linked = enable ? "true" : "false";
      runway.style.height = enable ? `${height + distance}px` : "";
      el.style.scrollSnapType = enable ? "none" : "";
      sync();
      schedule();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(panel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    media.addEventListener("change", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      media.removeEventListener("change", measure);
      cancelAnimationFrame(frame);
    };
  }, [sync, pinTop]);

  function scroll(direction: -1 | 1 | "start" | "end") {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const first = el.firstElementChild;
    const targets = Array.from(el.children, (child) =>
      Math.min(max, Math.max(0, (child as HTMLElement).offsetLeft - (first as HTMLElement).offsetLeft))
    );
    const next = direction === "start" ? 0 : direction === "end" ? max :
      direction === 1 ? targets.find((target) => target > el.scrollLeft + 4) ?? max :
      targets.findLast((target) => target < el.scrollLeft - 4) ?? 0;
    if (linked.current && track.current) {
      const y = window.scrollY + track.current.getBoundingClientRect().top - pinTop + next;
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, options: { duration: number }) => void } }).__lenis;
      if (lenis) lenis.scrollTo(y, { duration: 0.65 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    } else {
      el.scrollTo({ left: next, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLOListElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    scroll(event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : event.key === "Home" ? "start" : "end");
  }

  return (
    <section data-theme="night" data-ambient="0.5" aria-labelledby="process-title" className="py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal as="p" y={12} className="t-eyebrow">How we work</Reveal>
            <SplitHeading as="h2" id="process-title" className="t-section mt-4" text="From problem to product." />
          </div>
          <Reveal as="p" delay={0.12} className="t-lead text-mute lg:col-span-5 lg:col-start-8 lg:self-end">
            Four stages, with you involved in each. Nothing is built before the problem is understood.
          </Reveal>
        </div>

        <div ref={track} className="mt-10 lg:mt-14">
        <div ref={deck} className="process-scroll-deck">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <p id="process-scroll-hint" className="t-eyebrow">{scrollLinked ? "Scroll down to explore" : "Swipe or scroll to explore"} <span aria-hidden className="ml-1 text-accent">{scrollLinked ? "↓" : "→"}</span></p>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous process stage" aria-controls="process-rail" disabled={position.start} onClick={() => scroll(-1)} className="grid size-11 place-items-center border border-line text-fg transition-colors hover:border-accent hover:bg-accent hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:border-line disabled:hover:bg-transparent disabled:hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              <ArrowLeft size={19} aria-hidden />
            </button>
            <button type="button" aria-label="Next process stage" aria-controls="process-rail" disabled={position.end} onClick={() => scroll(1)} className="grid size-11 place-items-center border border-line text-fg transition-colors hover:border-accent hover:bg-accent hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:border-line disabled:hover:bg-transparent disabled:hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              <ArrowRight size={19} aria-hidden />
            </button>
          </div>
        </div>

        <ol id="process-rail" ref={rail} aria-label="Four stages of our process" aria-describedby="process-scroll-hint" tabIndex={0} onScroll={sync} onKeyDown={onKeyDown} data-lenis-prevent-horizontal className="relative mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent md:gap-5">
          {methodology.map((m, i) => (
            <li key={m.title} className="group flex min-w-0 shrink-0 basis-[86%] snap-start flex-col border border-line bg-ink sm:basis-[48%] xl:basis-[42%]">
              <div className="relative aspect-[16/10] overflow-hidden bg-[#181818]">
                <Image src={photographs[i].src} alt={photographs[i].alt} fill loading="eager" sizes="(min-width: 1280px) 600px, (min-width: 640px) 48vw, 86vw" className="object-cover brightness-[.85] saturate-[.75] transition-[filter,transform] duration-700 group-hover:brightness-100 group-hover:saturate-100 motion-safe:group-hover:scale-[1.035]" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                <div className="absolute bottom-4 left-5 flex items-center gap-3 text-white md:bottom-6 md:left-7">
                  <span className="h-px w-6 bg-[#ff3030]" aria-hidden />
                  <span className="font-mono text-sm">{m.index} / 04</span>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <h3 className="t-card">{m.title}</h3>
                <p className="t-body mt-3">{m.body}</p>
                <p className="mt-3 text-[15px] leading-[1.55] text-mute">{m.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <div aria-hidden="true" className="relative h-px w-full bg-line">
          <div className="absolute top-0 h-[2px] w-1/4 bg-accent" style={{ left: `${position.progress * 75}%` }} />
        </div>
        </div>
        </div>
      </div>
    </section>
  );
}
