import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { divisions, services, works, type Division } from "@/lib/content";
import { Split } from "@/components/ui/Split";
import { IconTile } from "@/components/ui/Icons";
import { IntelArt, StudioArt } from "@/components/ui/Illustrations";
import { ServiceSchematic } from "@/components/ui/Schematics";
import { Process } from "@/components/home/Process";
import { FinalCta } from "@/components/sections/FinalCta";

const LOOK = {
  studio: {
    theme: "theme-studio",
    palette: "studio",
    hero: "rings studio x=3.6 scale=1.05 my=5.2 ms=0.45",
    mid: "core studio x=3.8 alpha=0.45 my=5 ms=0.4",
    process: "terrain studio alpha=0.7",
    cta: "rings studio alpha=0.9 y=1.6 scale=0.7 my=4.4 ms=0.42",
  },
  intelligence: {
    theme: "theme-intel",
    palette: "intel",
    hero: "road intel alpha=0.85 my=3 ms=0.6",
    mid: "split intel x=0 alpha=0.4 scale=1.1 ms=0.5",
    process: "terrain intel alpha=0.7",
    cta: "road intel alpha=0.8 ms=0.6",
  },
} as const;

export function DivisionPage({ division }: { division: Division }) {
  const d = divisions[division];
  const look = LOOK[division];
  const otherKey = division === "studio" ? "intelligence" : "studio";
  const other = divisions[otherKey];
  const caps = services.filter((s) => s.division === division);
  const relatedWork = division === "studio" ? works.filter((w) => w.published) : [];

  return (
    <div className={look.theme}>
      {/* Hero */}
      <section data-scene={look.hero} className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-16 pt-[46svh] md:pt-32">
        <div className="container-x">
          <p className="eyebrow hero-rise mb-8">{d.name}</p>
          <h1 className="display max-w-[13ch] text-[clamp(2.8rem,8vw,8rem)] leading-[0.92] tracking-[-0.055em]" data-reveal="split" style={{ ["--reveal-delay" as string]: "150ms" }}>
            <Split>{d.headline}</Split>
          </h1>
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            <p className="hero-rise max-w-xl text-[clamp(1.05rem,1.3vw,1.2rem)] leading-[1.6] text-mute lg:col-span-6" style={{ ["--d" as string]: "420ms" }}>
              {d.body}
            </p>
            <div className="hero-rise flex flex-wrap gap-3 lg:col-span-5 lg:col-start-8 lg:justify-end" style={{ ["--d" as string]: "540ms" }}>
              <Link href="/contact" className="btn btn-accent">
                Start a project <ArrowUpRight className="size-4" aria-hidden />
              </Link>
              <a href="#capabilities" className="btn btn-ghost" data-no-transition>
                What we do <ArrowDown className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* What it covers: icon per discipline, with an illustration of the product */}
      <section data-scene={look.mid} aria-labelledby="disciplines" className="relative py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow mb-6" data-reveal>
              What {d.short} covers
            </p>
            <h2 id="disciplines" className="display max-w-[16ch] text-[clamp(2.2rem,4.6vw,4.2rem)]" data-reveal>
              {d.line}
            </h2>
            <ul className="mt-12 grid gap-3 sm:grid-cols-2">
              {d.disciplines.map((x, i) => (
                <li key={x} className="panel flex items-center gap-4 p-4" data-reveal style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
                  <IconTile name={x} />
                  <span className="text-[16px] font-medium">{x}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="stage overflow-hidden p-4 lg:col-span-5 lg:col-start-8" data-reveal>
            {division === "studio" ? <StudioArt className="h-auto w-full" /> : <IntelArt className="h-auto w-full" />}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" aria-labelledby="caps" className="relative scroll-mt-10 py-28 md:py-36">
        <div className="container-x">
          <p className="eyebrow mb-6" data-reveal>
            Services
          </p>
          <h2 id="caps" className="display mb-14 text-[clamp(2.2rem,4.6vw,4.2rem)]" data-reveal>
            What we deliver
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {caps.map((s, i) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                data-reveal
                data-cursor="view"
                data-cursor-label="Open"
                style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
                className="panel group flex flex-col p-7 transition-colors duration-500 hover:border-line-2 md:p-10"
              >
                <span className="stage relative block aspect-[16/9]">
                  <ServiceSchematic index={Number(s.index) - 1} className="absolute inset-0 h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110" />
                </span>
                <span className="mt-8 flex items-start justify-between gap-6">
                  <span>
                    <span className="block text-[clamp(1.6rem,2.4vw,2.2rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{s.title}</span>
                    <span className="mt-3 block max-w-md text-[16px] leading-relaxed text-mute">{s.short}</span>
                  </span>
                  <ArrowUpRight className="mt-1 size-5 shrink-0 text-mute transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Process
        steps={d.steps}
        label="How it works"
        scene={look.process}
        title="Four steps, start to finish"
      />

      {relatedWork.length > 0 && (
        <section aria-labelledby="dw" className="relative py-28">
          <div className="container-x">
            <p className="eyebrow mb-6" data-reveal>
              Case studies
            </p>
            <h2 id="dw" className="display mb-12 text-[clamp(2.2rem,4.6vw,4.2rem)]" data-reveal>
              Recent Studio work
            </h2>
            <ul className="grid gap-6 md:grid-cols-2">
              {relatedWork.map((w) => (
                <li key={w.slug}>
                  <Link href={`/works/${w.slug}`} className="group block" data-cursor="view" data-transition-label={w.title}>
                    {w.cover && (
                      <div className="overflow-hidden rounded-2xl border border-line" data-reveal="clip">
                        <Image src={w.cover.src} alt={w.cover.alt} width={w.cover.width} height={w.cover.height} sizes="(min-width: 768px) 50vw, 100vw" data-zoom className="aspect-[4/3] h-auto w-full object-cover" />
                      </div>
                    )}
                    <span className="mt-5 flex items-center justify-between">
                      <span className="text-[clamp(1.4rem,2.2vw,2rem)] font-medium tracking-[-0.03em]">{w.title}</span>
                      <span className="label">{w.industry}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* The other product */}
      <section className={`relative py-20 ${division === "studio" ? "theme-intel" : "theme-studio"}`}>
        <div className="container-x">
          <Link href={other.href} data-transition-label={other.name} className="panel group grid grid-cols-1 items-center gap-8 p-5 transition-colors hover:border-line-2 sm:p-6 md:grid-cols-2 md:p-10 [&>*]:min-w-0">
            <span className="stage block overflow-hidden p-3">
              {otherKey === "studio" ? <StudioArt className="h-auto w-full" /> : <IntelArt className="h-auto w-full" />}
            </span>
            <span className="block">
              <span className="eyebrow">Our other product</span>
              <span className="mt-6 block text-[clamp(1.9rem,3.6vw,3.2rem)] font-semibold leading-[1] tracking-[-0.04em]">{other.name}</span>
              <span className="mt-4 block max-w-md text-[16px] text-mute">{other.line}</span>
              <span className="btn btn-ghost mt-8 group-hover:border-accent">
                Explore <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </span>
          </Link>
        </div>
      </section>

      <FinalCta scene={look.cta} />
    </div>
  );
}
