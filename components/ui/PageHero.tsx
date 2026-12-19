import type { ReactNode } from "react";
import { Split } from "@/components/ui/Split";
import { Scramble } from "@/components/ui/Scramble";
import VelvetHaze from "@/components/ui/velvet-haze";
import { HAZE_TEXT } from "@/lib/haze";

/**
 * Inner-page header on Velvet Haze film: ruled technical label row, large headline, optional intro
 * and aside. The haze sizes itself to the content, so the header is as tall as it needs to be.
 */
export function PageHero({
  label,
  title,
  intro,
  children,
  aside,
}: {
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <VelvetHaze
      height="auto"
      params={HAZE_TEXT}
      aria-label={undefined}
      className="theme-dark border-b border-line"
    >
      <div className="container-x pointer-events-auto on-haze relative pb-20 pt-32 md:pb-28 md:pt-44 lg:pb-36 lg:pt-52">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <p className="dot-label hero-rise">
            <Scramble text={label} />
          </p>
          <span className="label hero-rise" aria-hidden>
            VandLabs — Studio &amp; Intelligence
          </span>
        </div>
        <div className="grid gap-14 pt-14 md:pt-20 lg:grid-cols-12 lg:gap-x-10">
          <div className={aside ? "lg:col-span-7" : "lg:col-span-11"}>
            <h1
              className="display max-w-[16ch] text-[clamp(2.8rem,6.6vw,6.5rem)] leading-[0.92] tracking-[-0.058em]"
              data-reveal="split"
              style={{ ["--reveal-delay" as string]: "120ms" }}
            >
              <Split>{title}</Split>
            </h1>
            {intro ? (
              <div className="hero-rise mt-8 max-w-2xl text-[clamp(1.05rem,1.3vw,1.2rem)] leading-[1.6] text-mute" style={{ ["--d" as string]: "180ms" }}>
                {intro}
              </div>
            ) : null}
            {children}
          </div>
          {aside ? (
            <div className="hero-rise lg:col-span-5" style={{ ["--d" as string]: "240ms" }}>
              {aside}
            </div>
          ) : null}
        </div>
      </div>
    </VelvetHaze>
  );
}
