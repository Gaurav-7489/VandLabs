import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Split } from "@/components/ui/Split";

export function Hero() {
  return (
    <section
      data-scene="mark brand x=4.3 y=1.1 scale=0.95 my=4.6 ms=0.5"
      className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-10 pt-[46svh] md:pt-32"
    >
      <div className="container-x relative">
        <p className="eyebrow hero-rise mb-7">Digital studio and technology company</p>

        <h1
          className="display max-w-[11ch] text-[clamp(3.1rem,10vw,10rem)] leading-[0.9] tracking-[-0.055em]"
          data-reveal="split"
          style={{ ["--reveal-delay" as string]: "150ms" }}
        >
          <Split>Building systems</Split>{" "}
          <span className="sw">
            <span style={{ ["--i" as string]: 2 }} className="text-accent">
              that think.
            </span>
          </span>
        </h1>

        <div className="mt-9 flex flex-col gap-8 md:mt-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="hero-rise max-w-lg text-[clamp(1.05rem,1.3vw,1.2rem)] leading-[1.6] text-mute" style={{ ["--d" as string]: "450ms" }}>
            We design brands and websites, and build AI and data systems that help businesses grow.
          </p>
          <div className="hero-rise flex flex-wrap gap-3" style={{ ["--d" as string]: "560ms" }}>
            <Link href="/contact" className="btn btn-primary">
              Start a project <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <a href="#products" className="btn btn-ghost" data-no-transition>
              See our products <ArrowDown className="size-4" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
