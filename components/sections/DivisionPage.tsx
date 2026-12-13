import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { divisions, services, works, type Division } from "@/lib/content";
import { Split } from "@/components/ui/Split";
import { Scramble } from "@/components/ui/Scramble";
import { ServiceSchematic } from "@/components/ui/Schematics";
import { Process } from "@/components/home/Process";
import { FinalCta } from "@/components/sections/FinalCta";

const LOOK = {
  studio: {
    theme: "theme-studio",
    palette: "studio",
    hero: "rings studio x=3.6 scale=1.05",
    mid: "core studio x=-3.4 alpha=0.6",
    process: "terrain studio alpha=0.85",
    cta: "rings studio alpha=1 y=1.2 scale=0.75",
  },
  intelligence: {
    theme: "theme-intel",
    palette: "intel",
    hero: "road intel alpha=1",
    mid: "split intel x=0 alpha=0.5 scale=1.1",
    process: "terrain intel alpha=0.85",
    cta: "road intel alpha=0.9",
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
      <section data-scene={look.hero} className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-10 pt-32">
        <div className="container-x">
          <p className="dot-label hero-rise mb-8">
            <Scramble text={d.kicker} />
          </p>
          <p className="label hero-rise mb-5 !text-fg" style={{ ["--d" as string]: "80ms" }}>
            {d.name}
          </p>
          <h1 className="display max-w-[13ch] text-[clamp(3rem,8.4vw,8.6rem)] leading-[0.9] tracking-[-0.058em]" data-reveal="split" style={{ ["--reveal-delay" as string]: "150ms" }}>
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
        <div className="hero-rise mt-14 border-y border-line py-5" style={{ ["--d" as string]: "680ms" }}>
          <div className="marquee" style={{ ["--marquee-speed" as string]: "30s" }}>
            {[0, 1].map((k) => (
              <ul key={k} className="marquee-track !gap-8 !pr-8" aria-hidden={k === 1 || undefined}>
                {[...d.disciplines, ...d.disciplines].map((x, i) => (
                  <li key={`${x}-${i}`} className="flex items-center gap-8 whitespace-nowrap font-mono text-[12px] uppercase tracking-[0.16em] text-mute">
                    {x}
                    <span className="size-1 rounded-full bg-accent" aria-hidden />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* What it covers */}
      <section data-scene={look.mid} aria-labelledby="disciplines" className="relative py-28 md:py-40">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="disciplines" className="dot-label" data-reveal>
              What {d.short} covers
            </h2>
            <p className="mt-6 max-w-sm text-[16px] leading-relaxed text-mute" data-reveal>
              {d.line}
            </p>
          </div>
          <ol className="lg:col-span-8">
            {d.disciplines.map((x, i) => (
              <li key={x} className="group relative overflow-hidden border-t border-line last:border-b" data-reveal style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
                <span
                  className="absolute inset-0 origin-bottom scale-y-0 bg-accent/10 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-y-100"
                  aria-hidden
                />
                <span className="relative flex items-baseline justify-between gap-6 py-6 md:py-8">
                  <span className="text-[clamp(1.6rem,3.6vw,3.4rem)] font-medium leading-none tracking-[-0.045em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-4">
                    {x}
                  </span>
                  <span className="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" aria-labelledby="caps" className="relative scroll-mt-10 py-28 md:py-36">
        <div className="container-x">
          <p className="dot-label mb-6" data-reveal>
            Core capabilities
          </p>
          <h2 id="caps" className="display mb-14 max-w-[16ch] text-[clamp(2.4rem,5vw,4.8rem)]" data-reveal="split">
            <Split>{division === "studio" ? "How we shape the way you are seen." : "How we change the way you operate."}</Split>
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {caps.map((s, i) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                data-spot
                data-reveal
                data-cursor="view"
                data-cursor-label="Open"
                style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
                className="panel group flex flex-col p-7 transition-colors duration-500 hover:border-line-2 md:p-10"
              >
                <span className="stage relative block aspect-[16/9]">
                  <ServiceSchematic index={Number(s.index) - 1} className="absolute inset-0 h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110" />
                </span>
                <span className="mt-8 flex items-center justify-between">
                  <span className="font-mono text-[12px] text-accent">{s.index}</span>
                  <ArrowUpRight className="size-5 text-mute transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
                </span>
                <span className="mt-4 block text-[clamp(1.8rem,2.8vw,2.8rem)] font-medium leading-[1.02] tracking-[-0.04em]">{s.title}</span>
                <span className="mt-4 block max-w-lg text-[15px] leading-relaxed text-mute">{s.intro}</span>
                <span className="mt-8 grid gap-x-6 gap-y-2 border-t border-line pt-6 sm:grid-cols-2">
                  {s.deliverables.map((x) => (
                    <span key={x} className="flex items-center gap-2.5 text-[14px] text-mute">
                      <span className="size-1 rounded-full bg-accent" aria-hidden />
                      {x}
                    </span>
                  ))}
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
        title={
          <>
            {division === "studio" ? "Four steps from idea" : "Four steps from scattered data"}{" "}
            <em className="text-mute">{division === "studio" ? "to a brand that performs." : "to decisions that run themselves."}</em>
          </>
        }
      />

      {relatedWork.length > 0 && (
        <section aria-labelledby="dw" className="relative py-28">
          <div className="container-x">
            <h2 id="dw" className="dot-label mb-12" data-reveal>
              Studio work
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
          <Link href={other.href} data-spot data-transition-label={other.name} className="panel group flex flex-col gap-10 p-8 transition-colors hover:border-line-2 md:flex-row md:items-end md:justify-between md:p-14">
            <span>
              <span className="dot-label">The other half of VandLabs</span>
              <span className="mt-8 block text-[clamp(2.2rem,5vw,4.6rem)] font-medium leading-[0.95] tracking-[-0.05em]">{other.name}</span>
              <span className="mt-4 block max-w-lg text-[16px] text-mute">{other.line}</span>
            </span>
            <span className="flex size-20 shrink-0 items-center justify-center rounded-full border border-line-2 transition-colors duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
              <ArrowUpRight className="size-7" aria-hidden />
            </span>
          </Link>
        </div>
      </section>

      <FinalCta scene={look.cta} />
    </div>
  );
}
