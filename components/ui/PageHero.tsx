import type { ReactNode } from "react";
import { Split } from "@/components/ui/Split";
import { Scramble } from "@/components/ui/Scramble";

/** Inner-page header: ruled technical label row, large headline, optional intro and aside. */
export function PageHero({
  label,
  title,
  intro,
  children,
  aside,
  scene = "core brand x=3.8 alpha=0.85",
}: {
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  scene?: string;
}) {
  return (
    <section data-scene={scene} className="relative overflow-hidden pb-16 pt-36 md:pb-24 md:pt-48">
      <div className="container-x relative">
        <div className="flex items-center justify-between">
          <p className="dot-label hero-rise">
            <Scramble text={label} />
          </p>
        </div>
        <div className="grid gap-12 pt-10 md:pt-12 lg:grid-cols-12 lg:gap-6">
          <div className={aside ? "lg:col-span-7" : "lg:col-span-11"}>
            <h1
              className="display max-w-[15ch] text-[clamp(2.8rem,7vw,7rem)] leading-[0.9] tracking-[-0.058em]"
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
    </section>
  );
}
