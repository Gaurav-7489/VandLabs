"use client";

import { useEffect, useRef, useState } from "react";
import { methodology } from "@/lib/content";
import { MorphField, type Shape } from "@/components/visual/MorphField";
import { SplitHeading } from "@/components/motion";
import styles from "./Process.module.css";

/** The same drawing at each stage: found, drawn, built, grown. */
const STAGES: { shape: Shape; label: string }[] = [
  { shape: "signal", label: "A clear pattern found inside a noisy signal" },
  { shape: "blueprint", label: "The same points drawn up as a plan on construction lines" },
  { shape: "modules", label: "The plan built: separate parts docked into one working system" },
  { shape: "growth", label: "The system extending outward into a growing network" },
];

/**
 * Screen 6. One project, followed from start to finish. The drawing stays beside the text while the
 * four stages scroll past in ordinary page flow (no pinning, nothing hidden), and develops into the
 * next stage as each one reaches the middle of the screen.
 */
export function Process() {
  const [stage, setStage] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const small = window.matchMedia("(max-width: 1023px)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStage(Number((e.target as HTMLElement).dataset.stage));
      },
      { rootMargin: small ? "-66% 0px -33% 0px" : "-50% 0px -49% 0px" },
    );
    Array.from(el.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section data-theme="night" data-scene="network" data-ambient="0.55" aria-labelledby="process-title" className="py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <SplitHeading as="h2" id="process-title" className="t-section lg:col-span-7" text="From problem to product." />
          <p className="t-lead text-mute lg:col-span-4 lg:col-start-9 lg:self-end" data-reveal>
            Four stages, with you involved in each. Nothing is built before the problem is understood.
          </p>
        </div>

        <div className={styles.body}>
          <div className={styles.visual}>
            <MorphField {...STAGES[stage]} className={styles.field} />
          </div>
          <ol ref={list} className={styles.stages}>
            {methodology.map((m, i) => (
              <li key={m.title} data-stage={i} data-current={i === stage ? "" : undefined} className={styles.stage}>
                <h3 className="t-display">{m.title}</h3>
                <p className="t-lead mt-5 max-w-[30ch]">{m.body}</p>
                <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.5] text-mute">{m.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
