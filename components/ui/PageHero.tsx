import { FramePrint } from "@/components/ui/FramePrint";
import type { ReactNode } from "react";
import { Split } from "@/components/ui/Split";
import { Scramble } from "@/components/ui/Scramble";

/** Inner-page header: ruled technical label row, large headline, optional intro and aside. */
export function PageHero({
  tone = "blue",
  label,
  title,
  intro,
  children,
  aside,
}: {
  tone?: "blue" | "studio" | "intelligence" | "work";
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section data-tone={tone} className="page-hero relative overflow-hidden border-b border-line pb-14 pt-24 md:pb-20 md:pt-28">
      <div className="container-x relative">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <p className="dot-label hero-rise">
            <Scramble text={label} />
          </p>
          <span className="label hero-rise" aria-hidden>
            VandLabs — Studio &amp; Intelligence
          </span>
        </div>
        <div className="grid gap-12 pt-12 md:pt-16 lg:grid-cols-12 lg:gap-6">
          <div className={aside ? "lg:col-span-7" : "lg:col-span-8"}>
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
          ) : <div className="hidden lg:col-span-4 lg:block relative"><FramePrint /></div>}
        </div>
      </div>
    </section>
  );
}
