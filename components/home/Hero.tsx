import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Split } from "@/components/ui/Split";
import { Scramble } from "@/components/ui/Scramble";
import { LiveClock } from "@/components/ui/LiveClock";
import { divisions, site } from "@/lib/content";

export function Hero() {
  return (
    <section data-scene="mark brand x=4.3 y=1.1 scale=0.95" className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-8 pt-32 md:pb-10">
      <div className="container-x relative">
        <p className="dot-label hero-rise mb-8 md:mb-10">
          <Scramble text="VandLabs — Strategy, design, engineering & AI" />
        </p>

        <h1
          className="display max-w-[11ch] text-[clamp(3.4rem,10.5vw,10.5rem)] leading-[0.88] tracking-[-0.06em]"
          data-reveal="split"
          style={{ ["--reveal-delay" as string]: "200ms" }}
        >
          <Split>Building systems</Split>{" "}
          <span className="sw">
            <span style={{ ["--i" as string]: 2 }}>
              <em className="text-gradient pr-[0.08em]">that think.</em>
            </span>
          </span>
        </h1>

        <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:items-end">
          <p className="hero-rise max-w-xl text-[clamp(1.05rem,1.35vw,1.25rem)] leading-[1.6] text-mute lg:col-span-5" style={{ ["--d" as string]: "500ms" }}>
            {site.description.split(". Two products")[0]}.
          </p>
          <div className="hero-rise flex flex-wrap gap-3 lg:col-span-4" style={{ ["--d" as string]: "620ms" }}>
            <Link href="/contact" className="btn btn-primary">
              Start a project <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <a href="#products" className="btn btn-ghost" data-no-transition>
              Explore our products <ArrowDown className="size-4" aria-hidden />
            </a>
          </div>
        </div>

        <div className="hero-rise mt-14 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between" style={{ ["--d" as string]: "760ms" }}>
          <div className="flex flex-wrap gap-2">
            <Link href={divisions.studio.href} className="pill theme-studio transition-colors hover:border-line-2 hover:text-fg">
              <span className="size-1.5 rounded-full bg-ember" aria-hidden /> {divisions.studio.name}
            </Link>
            <Link href={divisions.intelligence.href} className="pill theme-intel transition-colors hover:border-line-2 hover:text-fg">
              <span className="size-1.5 rounded-full bg-ion" aria-hidden /> {divisions.intelligence.name}
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <LiveClock className="text-dim" />
            <span className="label hidden items-center gap-2 md:inline-flex">
              <span className="relative block h-7 w-[18px] rounded-full border border-line-2" aria-hidden>
                <span className="absolute left-1/2 top-1.5 block h-1.5 w-[2px] -translate-x-1/2 animate-bounce rounded bg-fg" />
              </span>
              Scroll
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
