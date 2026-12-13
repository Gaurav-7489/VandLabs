import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { works } from "@/lib/content";
import { Split } from "@/components/ui/Split";

export function Work() {
  const published = works.filter((w) => w.published);
  const upcoming = works.filter((w) => !w.published);
  return (
    <section data-scene="cloud brand alpha=0.3" aria-labelledby="work-title" className="relative py-28 md:py-40">
      <div className="container-x">
        <div className="mb-16 flex flex-col gap-6 md:mb-24 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-6" data-reveal>
              Case studies
            </p>
            <h2 id="work-title" className="display text-[clamp(2.4rem,5vw,5rem)]" data-reveal="split">
              <Split>Selected work</Split>
            </h2>
          </div>
          <Link href="/works" className="btn btn-ghost self-start md:self-auto" data-reveal>
            All work <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>

        <ul className="grid gap-x-6 gap-y-20 md:grid-cols-12">
          {published.map((w, i) => (
            <li key={w.slug} className={i % 2 ? "md:col-span-5 md:col-start-8 md:mt-40" : "md:col-span-7"}>
              <Link href={`/works/${w.slug}`} className="group block" data-cursor="view" data-cursor-label="View" data-transition-label={w.title}>
                <div className="relative overflow-hidden rounded-2xl border border-line" data-reveal="clip">
                  {w.cover && (
                    <Image
                      src={w.cover.src}
                      alt={w.cover.alt}
                      width={w.cover.width}
                      height={w.cover.height}
                      sizes="(min-width: 768px) 58vw, 100vw"
                      data-zoom
                      className={`h-auto w-full object-cover transition-[filter] duration-700 group-hover:brightness-110 ${i % 2 ? "aspect-[4/5]" : "aspect-[4/3]"}`}
                    />
                  )}
                </div>
                <div className="mt-6 flex items-start justify-between gap-6">
                  <div>
                    <p className="mb-2 text-[14px] text-mute">{w.industry}</p>
                    <h3 className="text-[clamp(1.7rem,2.8vw,2.6rem)] font-medium tracking-[-0.035em]">{w.title}</h3>
                  </div>
                  <span className="mt-2 flex size-12 shrink-0 items-center justify-center rounded-full border border-line transition-colors duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
                    <ArrowUpRight className="size-5" aria-hidden />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {upcoming.length > 0 && (
          <ul className="mt-24 border-t border-line">
            {upcoming.map((w) => (
              <li key={w.slug} className="border-b border-line">
                <Link href={`/works/${w.slug}`} className="group flex flex-wrap items-center justify-between gap-4 py-6">
                  <span className="text-[clamp(1.3rem,2vw,1.8rem)] font-medium tracking-[-0.03em] text-soft transition-colors group-hover:text-fg">{w.title}</span>
                  <span className="text-[14px] text-mute">Case study coming soon</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
