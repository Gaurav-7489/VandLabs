import type { ReactNode } from "react";
import { Split } from "@/components/ui/Split";
import { Scramble } from "@/components/ui/Scramble";

/** Inner-page header: mono label row, two-tone headline, optional intro and aside. */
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
    <section className="relative overflow-hidden border-b border-line pb-16 pt-32 md:pb-24 md:pt-40">
      <div className="container-x relative grid gap-12 lg:grid-cols-12">
        <div className={aside ? "lg:col-span-7" : "lg:col-span-11"}>
          <p className="dot-label hero-rise mb-10 md:mb-14">
            <Scramble text={label} />
          </p>
          <h1 className="display max-w-[18ch] text-[clamp(2.6rem,5.6vw,5.25rem)]" data-reveal="split" style={{ ["--reveal-delay" as string]: "120ms" }}>
            <Split>{title}</Split>
          </h1>
          {intro ? (
            <div className="hero-rise mt-8 max-w-2xl text-[clamp(1.05rem,1.3vw,1.2rem)] leading-[1.6] text-mute" style={{ ["--d" as string]: "180ms" }}>
              {intro}
            </div>
          ) : null}
          {children}
        </div>
        {aside ? <div className="hero-rise lg:col-span-5" style={{ ["--d" as string]: "240ms" }}>{aside}</div> : null}
      </div>
    </section>
  );
}
