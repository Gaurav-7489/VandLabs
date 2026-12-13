"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Step = { title: string; body: string; index?: string; state?: string };

/**
 * A process told in steps: the heading and a big step counter stay in place
 * while the steps scroll past; the active step lights up.
 */
export function Process({
  steps,
  label = "How we work",
  title,
  scene = "terrain brand alpha=0.9",
}: {
  steps: readonly Step[];
  label?: string;
  title: React.ReactNode;
  scene?: string;
}) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const items = Array.from(list.current?.children ?? []) as HTMLElement[];
    const triggers = items.map((el, i) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 60%",
        onToggle: (self) => self.isActive && setActive(i),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <section data-scene={scene} aria-labelledby="process-title" className="relative py-28 md:py-40">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <p className="dot-label mb-6">{label}</p>
            <h2 id="process-title" className="display text-[clamp(2.6rem,5vw,5rem)]">
              {title}
            </h2>
            <div className="mt-12 hidden items-end gap-6 lg:flex" aria-hidden>
              <span className="font-mono text-[clamp(5rem,9vw,9rem)] leading-[0.8] tracking-[-0.06em] tabular-nums">
                {String(active + 1).padStart(2, "0")}
              </span>
              <span className="mb-2 flex flex-col gap-2">
                {steps.map((s, i) => (
                  <span key={s.title} className={`block h-[2px] rounded-full transition-all duration-700 ${i === active ? "w-16 bg-accent" : "w-6 bg-line-2"}`} />
                ))}
              </span>
            </div>
          </div>
        </div>
        <ol ref={list} className="lg:col-span-6 lg:col-start-7">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className={`border-t border-line py-12 transition-opacity duration-700 md:py-16 lg:min-h-[52vh] ${i === active ? "opacity-100" : "lg:opacity-35"}`}
            >
              <p className="label mb-6 flex items-center gap-3">
                <span className="text-accent">{s.index ?? String(i + 1).padStart(2, "0")}</span>
                {s.state ? <span>— {s.state}</span> : null}
              </p>
              <h3 className="text-[clamp(2rem,3.6vw,3.4rem)] font-medium leading-[1] tracking-[-0.045em]">{s.title}</h3>
              <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-mute">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
