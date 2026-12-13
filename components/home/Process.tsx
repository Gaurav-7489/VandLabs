"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { IdeaIcon } from "@/components/ui/Icons";

type Step = { title: string; body: string; short?: string };

/**
 * A process told in steps. Each step is an icon, a word and one sentence. On wide screens the
 * heading and a progress rail stay in place while the steps scroll past.
 */
export function Process({
  steps,
  label = "Process",
  title,
  scene = "terrain brand alpha=0.8",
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
        start: "top 62%",
        end: "bottom 62%",
        onToggle: (self) => self.isActive && setActive(i),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <section data-scene={scene} aria-labelledby="process-title" className="relative py-28 md:py-36">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow mb-6">{label}</p>
            <h2 id="process-title" className="display max-w-[12ch] text-[clamp(2.4rem,5vw,4.8rem)]">
              {title}
            </h2>
            {/* progress rail: one segment per step */}
            <div className="mt-12 hidden gap-2 lg:flex" aria-hidden>
              {steps.map((s, i) => (
                <span key={s.title} className="flex flex-col gap-3">
                  <span className={`block h-[3px] w-16 rounded-full transition-colors duration-700 ${i <= active ? "bg-accent" : "bg-line-2"}`} />
                  <span className={`text-[13px] font-medium transition-colors duration-700 ${i === active ? "text-fg" : "text-dim"}`}>{s.title}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
        <ol ref={list} className="lg:col-span-6 lg:col-start-7">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className={`flex gap-6 border-t border-line py-10 transition-opacity duration-700 md:py-14 lg:min-h-[44vh] ${i === active ? "" : "lg:opacity-50"}`}
            >
              <span className={`flex size-14 shrink-0 items-center justify-center rounded-xl border transition-colors duration-700 ${i <= active ? "border-accent/50 bg-accent/10 text-accent" : "border-line bg-ink-2 text-mute"}`}>
                <IdeaIcon name={s.title} className="size-6" />
              </span>
              <span>
                <span className="font-mono text-[13px] text-dim">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-1 text-[clamp(1.6rem,2.6vw,2.4rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{s.title}</h3>
                <p className="mt-3 max-w-md text-[17px] leading-relaxed text-mute">{s.short ?? s.body}</p>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
