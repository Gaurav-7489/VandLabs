"use client";

import { LogoMark } from "@/components/ui/Logo";

/**
 * Opening animation, pure CSS so it also runs without JavaScript. A black panel shows the mark
 * and the name rising into place, then the tagline, then the panel lifts away to reveal the page.
 * Plays only on the first ever visit (see the script in app/layout.tsx), can be skipped with a click,
 * and is skipped entirely for visitors who ask for reduced motion.
 */
export function Intro() {
  return (
    <div className="intro" aria-hidden onClick={() => document.documentElement.classList.add("intro-seen")}>
      <div className="flex flex-col items-center gap-6">
        <LogoMark className="intro-mark h-16 w-auto text-[#f7f9ff] md:h-20" />
        <p className="intro-name display text-[clamp(3.5rem,11vw,11rem)] leading-[0.85] tracking-[-0.065em] text-[#f7f9ff]">
          <span className="inline-block overflow-hidden align-top">
            <span className="intro-word" style={{ ["--d" as string]: "0.35s" }}>
              VandLabs
            </span>
          </span>
          <span className="inline-block overflow-hidden align-top text-[#ff650f]">
            <span className="intro-word" style={{ ["--d" as string]: "0.6s" }}>
              .
            </span>
          </span>
        </p>
        <p className="intro-tag font-semibold tracking-[-0.03em] text-[#ff650f] text-[clamp(1.2rem,2.2vw,2rem)]">Innovate. Create. Solve.</p>
      </div>
    </div>
  );
}
