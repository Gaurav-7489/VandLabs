import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export function Hero() {
  return (
    <section
      data-scene="connect brand x=4.3 y=3 alpha=0.9 my=4.6 ms=0.5"
      className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-12 pt-[40svh] md:pt-32"
    >
      <div className="container-x relative">
        <p className="eyebrow mb-7">Digital studio and technology company</p>

        <h1 className="t-hero max-w-[11ch]">
          Building systems <span className="text-accent">that think.</span>
        </h1>

        <div className="mt-9 flex flex-col gap-8 md:mt-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="t-lead max-w-lg">
            We design brands and websites, and build AI and data systems that help businesses grow.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-glass">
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
