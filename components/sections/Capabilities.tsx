"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { divisions, services } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Split } from "@/components/ui/Split";

const divisionName = { studio: divisions.studio.name, intelligence: divisions.intelligence.name } as const;

/** Two frames per discipline, in service order. Files live in public/images/disciplines. */
const FRAMES_PER = 2;
const reel: { src: string; alt: string }[][] = [
  [
    { src: "branding-a", alt: "Brand identity stationery: letterhead, business cards and an embossed mark" },
    { src: "branding-b", alt: "A fan of brand colour swatches from navy to orange" },
  ],
  [
    { src: "web-a", alt: "Layered website screens floating in a dark studio" },
    { src: "web-b", alt: "A tablet and a phone showing a responsive brand site" },
  ],
  [
    { src: "ai-a", alt: "A glass orb holding a glowing neural network" },
    { src: "automation", alt: "Interlocking gears, one lit in orange" },
  ],
  [
    { src: "data-a", alt: "A field of data columns with the highest values lit" },
    { src: "data-b", alt: "A flowing wave of data points shifting from blue to orange" },
  ],
];
const frames = reel.flatMap((f, s) => f.map((x, k) => ({ ...x, s, k })));
const LAST = frames.length - 1;

/**
 * What VandLabs does, as a camera reel. On wide screens the section pins and scrolling rolls a
 * film strip through a viewfinder gate, frame by frame: two frames per discipline, and the
 * index beside it follows. Selecting a discipline (click, tap or arrow keys) rolls the reel to
 * it. On small screens nothing pins; the selection rolls the reel. With reduced motion the reel
 * cuts straight to the frame.
 */
export function Capabilities() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const counter = useRef<HTMLSpanElement>(null);
  const tc = useRef<HTMLSpanElement>(null);
  const pinned = useRef(false);
  const goal = useRef(0);
  const current = services[active];

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 1024px)");
    let pos = 0;
    let raf = 0;
    let shown = -1;
    let last = performance.now();

    const fromScroll = () => {
      const el = track.current;
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      // detents: each frame holds in the gate for a stretch of scrolling, then the film advances
      const x = p * LAST;
      const f = Math.min(LAST - 1, Math.floor(x));
      const t = Math.min(1, Math.max(0, (x - f - 0.3) / 0.4));
      return f + t * t * (3 - 2 * t);
    };

    const paint = () => {
      const h = strip.current?.clientHeight ?? 1;
      const step = h * 0.86;
      items.current.forEach((el, i) => {
        if (!el) return;
        const d = i - pos;
        const a = Math.max(-1.6, Math.min(1.6, d));
        // frames ride a drum: they curve away above and below the gate and darken
        // one frame apart is one frame height plus the film gap, so frames never overlap
        const angle = a * 0.3;
        const y = (Math.sin(angle) / Math.sin(0.3)) * step * 1.07;
        const z = (Math.cos(angle) - 1) * step * 1.6;
        el.style.transform = `translate3d(0, ${y}px, ${z}px) rotateX(${-angle}rad)`;
        el.style.opacity = String(Math.max(0, 1 - Math.abs(d) * 0.3));
        el.style.filter = `brightness(${1 - Math.min(0.55, Math.abs(d) * 0.45)})`;
        el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      });
      strip.current?.style.setProperty("--roll", `${-pos * step * 0.5}px`);
      const f = Math.round(pos);
      if (f !== shown) {
        shown = f;
        if (counter.current) counter.current.textContent = `${String(f + 1).padStart(2, "0")} / ${String(frames.length).padStart(2, "0")}`;
        if (tc.current) tc.current.textContent = `00:00:${String(f * 3).padStart(2, "0")}:${String((f * 7) % 24).padStart(2, "0")}`;
        // while pinned, the scroll position owns the selection; otherwise the selection owns the reel
        if (pinned.current) {
          const s = frames[Math.min(LAST, Math.max(0, f))].s;
          setActive((prev) => (prev === s ? prev : s));
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      pinned.current = wide.matches && !reduced;
      const target = pinned.current ? fromScroll() : goal.current;
      pos = reduced ? target : pos + (target - pos) * Math.min(1, dt * (pinned.current ? 9 : 5));
      if (Math.abs(target - pos) < 0.001) pos = target;
      paint();
      raf = requestAnimationFrame(frame);
    };

    // only animate while the section is near the screen
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      },
      { rootMargin: "200px" },
    );
    if (track.current) io.observe(track.current);
    pos = goal.current;
    paint();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const select = (i: number) => {
    setActive(i);
    const f = i * FRAMES_PER;
    goal.current = f;
    if (pinned.current && track.current) {
      // roll by scrolling: the pinned reel follows the page
      const r = track.current.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const y = window.scrollY + r.top + (f / LAST) * span + 2;
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = services.length;
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };

  return (
    <section data-theme="teal" aria-labelledby="capabilities-title" className="pt-14 md:pt-24">
      <div className="container-x">
        <Eyebrow label="What we do" />
        <h2 id="capabilities-title" className="display mt-10 max-w-[14ch] text-[clamp(2.6rem,6.4vw,6.25rem)] leading-[0.92] tracking-[-0.058em] md:mt-12" data-reveal="split">
          <Split>Four disciplines, one system.</Split>
        </h2>
      </div>

      {/* tall on wide screens: the extra height is the reel's length */}
      <div ref={track} className="reel-track relative lg:h-[420svh] motion-reduce:lg:h-auto">
        <div className="container-x pb-14 pt-10 md:pb-24 md:pt-14 lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center lg:py-0 motion-reduce:lg:static motion-reduce:lg:h-auto motion-reduce:lg:py-14">
          <div className="grid w-full gap-8 lg:grid-cols-12 lg:gap-6">
            {/* the index */}
            <div className="lg:col-span-6 lg:pt-16">
              <div role="tablist" aria-orientation="vertical" aria-label="Services" className="border-t border-line">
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
                      onClick={() => select(i)}
                      onKeyDown={(e) => onKey(e, i)}
                      className="group relative grid w-full grid-cols-[2.75rem_1fr] items-baseline gap-x-3 border-b border-line py-4 text-left md:grid-cols-[3.5rem_1fr] md:py-5"
                    >
                      <span className={`font-mono text-[13px] transition-colors duration-300 ${on ? "text-accent" : "text-soft"}`}>{s.index}</span>
                      <span>
                        <span
                          className={`block text-[clamp(1.5rem,2.7vw,2.5rem)] font-semibold leading-[1.02] tracking-[-0.045em] transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] ${
                            on ? "translate-x-1 text-fg" : "text-soft group-hover:text-mute"
                          }`}
                        >
                          {s.title}
                        </span>
                        <span className="label mt-1.5 block">{divisionName[s.division]}</span>
                      </span>
                      <span
                        className={`absolute -bottom-px left-0 h-[2px] origin-left bg-accent transition-transform duration-700 ease-[var(--ease-out-expo)] ${on ? "scale-x-100" : "scale-x-0"}`}
                        aria-hidden
                      />
                    </button>
                  );
                })}
              </div>
              <div id="cap-panel" role="tabpanel" aria-labelledby={`cap-tab-${current.slug}`} className="mt-6">
                <p className="max-w-[46ch] text-[clamp(1.05rem,1.3vw,1.2rem)] leading-[1.5]">{current.short}</p>
                <p className="mt-2 max-w-[52ch] text-[15px] leading-[1.6] text-mute">{current.problem}</p>
                <Link href={`/services/${current.slug}`} className="btn btn-ghost mt-6">
                  Explore {current.title}
                </Link>
              </div>
            </div>

            {/* the reel */}
            <div className="lg:col-span-6">
              <div className="reel">
                <div ref={strip} className="reel-strip">
                  {frames.map((f, i) => (
                    <div
                      key={f.src}
                      ref={(el) => {
                        items.current[i] = el;
                      }}
                      className="reel-frame"
                    >
                      <Image src={`/images/disciplines/${f.src}.webp`} alt={f.alt} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" priority={i < 2} />
                      <span className="reel-tag" aria-hidden>
                        {services[f.s].index}
                        {String.fromCharCode(65 + f.k)}
                      </span>
                    </div>
                  ))}
                </div>
                {/* viewfinder gate */}
                <div className="reel-gate" aria-hidden>
                  <span className="reel-corner tl" />
                  <span className="reel-corner tr" />
                  <span className="reel-corner bl" />
                  <span className="reel-corner br" />
                  <span className="reel-rec">
                    <i /> REC <span ref={tc}>00:00:00:00</span>
                  </span>
                  <span ref={counter} className="reel-count">
                    01 / {String(frames.length).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
