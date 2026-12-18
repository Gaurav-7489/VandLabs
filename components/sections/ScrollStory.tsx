"use client";

import { useEffect, useState } from "react";
import { useScrollProgress } from "@/lib/hooks";

export type StoryStep = { index: string; title: string; body?: string };

/**
 * Per-page scroll story: a sticky stage stays in view while a list of steps scrolls past it.
 * The active step is read from the list's own scroll position (no scroll hijacking, no pinning
 * library). Below lg the stage is hidden and the list reads as a plain, fully visible sequence.
 */
export function ScrollStory({
  id,
  label,
  steps,
  showTitleOnStage = false,
}: {
  id: string;
  label: string;
  steps: StoryStep[];
  /** Show each step's title large on the stage (suits short items such as disciplines). */
  showTitleOnStage?: boolean;
}) {
  const [trackRef, progress] = useScrollProgress<HTMLOListElement>("pinned");
  const [active, setActive] = useState(0);
  const count = steps.length;

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const loop = () => {
      const p = progress.current ?? 0;
      const next = Math.min(count - 1, Math.max(0, Math.floor(p * count)));
      if (next !== last) {
        last = next;
        setActive(next);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress, count]);

  const current = steps[active];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
      <ol ref={trackRef} aria-labelledby={id} className="flex flex-col lg:col-span-6">
        {steps.map((s, i) => (
          <li
            key={`${s.index}-${s.title}`}
            className={`relative border-t border-line py-7 transition-opacity duration-700 lg:flex lg:min-h-[52svh] lg:flex-col lg:justify-center lg:py-10 ${
              i === active ? "is-active" : "lg:opacity-40"
            }`}
            data-reveal
          >
            <span className="gline !top-[-1px] !bottom-auto" aria-hidden />
            <p className="flex items-center gap-4">
              <span className="font-mono text-[13px] text-accent">{s.index}</span>
              <span className={`ml-auto size-2 transition-colors duration-500 ${i === active ? "bg-accent" : "bg-line-2"}`} aria-hidden />
            </p>
            {showTitleOnStage ? (
              <p className="mt-5 text-[clamp(1.4rem,2.6vw,2.4rem)] font-medium leading-snug tracking-tight">{s.title}</p>
            ) : (
              <p className="mt-5 text-[clamp(1.1rem,1.6vw,1.4rem)] font-medium leading-snug tracking-tight">{s.title}</p>
            )}
            {s.body ? <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-mute">{s.body}</p> : null}
          </li>
        ))}
      </ol>

      <div className="hidden lg:col-span-6 lg:block">
        <div className="sticky top-[calc(66px+1.5rem)]">
          <div className="stage relative aspect-[4/3.4] w-full border border-line lg:h-[calc(100svh-66px-3rem)] lg:aspect-auto" aria-hidden>
            <div className="absolute inset-x-0 top-0 flex justify-between p-5">
              <p className="label text-[#a3a19b]">
                <span className="text-[#f4f2ed]">{current.index}</span> / {label}
              </p>
              <p className="label text-accent">
                {String(active + 1).padStart(2, "0")} of {String(count).padStart(2, "0")}
              </p>
            </div>
            <div className="absolute inset-0 flex flex-col items-start justify-center gap-6 px-8">
              <span className="display text-[clamp(7rem,16vw,15rem)] leading-none tracking-[-0.07em] text-[#f4f2ed]/90 transition-colors duration-700">
                {current.index}
              </span>
              {showTitleOnStage ? (
                <span className="display max-w-[14ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[0.95] tracking-[-0.05em] text-accent">
                  {current.title}
                </span>
              ) : null}
            </div>
            <div className="absolute inset-x-5 bottom-5 grid gap-1" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
              {steps.map((s, i) => (
                <span key={`${s.index}-bar`} className={`h-[3px] transition-colors duration-500 ${i <= active ? "bg-accent" : "bg-[#2a2a2a]"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
