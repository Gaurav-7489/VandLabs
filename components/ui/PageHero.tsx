import type { ReactNode } from "react";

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
    <section className="relative overflow-hidden border-b border-line pb-20 pt-40 md:pb-28 md:pt-52">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
      <div className="container-x relative grid gap-12 lg:grid-cols-12">
        <div className={aside ? "lg:col-span-7" : "lg:col-span-11"}>
          <p className="label hero-rise mb-8 flex items-center gap-3">
            <span className="inline-block size-1.5 rounded-full bg-cyan" aria-hidden />
            {label}
          </p>
          <h1 className="display hero-rise max-w-[18ch] text-[clamp(2.8rem,7vw,7rem)]" style={{ ["--d" as string]: "80ms" }}>
            {title}
          </h1>
          {intro ? (
            <div className="hero-rise mt-10 max-w-2xl text-[clamp(1.05rem,1.4vw,1.25rem)] leading-relaxed text-mute" style={{ ["--d" as string]: "180ms" }}>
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
