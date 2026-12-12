import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { works } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Chapter 05: selected work, using only verified content. */
export function SelectedWork() {
  return (
    <section aria-labelledby="work-title" className="relative border-t border-line bg-ink py-28 md:py-40">
      <div className="container-x">
        <SectionHead index="05" label="Selected work" id="work-title" title="Systems built for real businesses.">
          Each engagement starts with how the business works, then shapes the experience around it.
        </SectionHead>

        <div className="mt-20 space-y-24 md:space-y-32">
          {works
            .filter((w) => w.published)
            .map((w, i) => (
              <article key={w.slug} className="grid gap-10 lg:grid-cols-12 lg:gap-12" aria-labelledby={`work-${w.slug}`}>
                <Link
                  href={`/works/${w.slug}`}
                  className={`group relative block overflow-hidden border border-line bg-ink-2 lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}
                  data-reveal
                  aria-label={`${w.title} case study`}
                >
                  {w.cover && (
                    <Image
                      src={w.cover.src}
                      alt={w.cover.alt}
                      width={w.cover.width}
                      height={w.cover.height}
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      className="aspect-[16/11] h-auto w-full object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  )}
                  <span className="label absolute left-4 top-4 bg-ink/80 px-2.5 py-1.5 text-fg">{w.industry}</span>
                </Link>
                <div className={`flex flex-col lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`} data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
                  <p className="label mb-5">
                    <span className="text-fg">0{i + 1}</span> — {w.services.join(" · ")}
                  </p>
                  <h3 id={`work-${w.slug}`} className="display text-[clamp(2.2rem,4vw,3.75rem)]">
                    {w.title}
                  </h3>
                  <dl className="mt-8 space-y-6 text-[15px] leading-relaxed">
                    <div>
                      <dt className="label mb-2">Challenge</dt>
                      <dd className="text-mute">{w.challenge[0]}</dd>
                    </div>
                    <div>
                      <dt className="label mb-2">Solution</dt>
                      <dd className="text-mute">{w.solution[0]}</dd>
                    </div>
                    <div>
                      <dt className="label mb-2">Technologies</dt>
                      <dd className="text-fg/85">{w.technologies.join(" / ")}</dd>
                    </div>
                    {w.outcomes.length > 0 && (
                      <div>
                        <dt className="label mb-2">Outcomes</dt>
                        <dd>
                          <ul className="space-y-1 text-fg/85">
                            {w.outcomes.map((o) => (
                              <li key={o}>{o}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    )}
                  </dl>
                  <Link href={`/works/${w.slug}`} className="btn btn-ghost mt-10 self-start">
                    View case study <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
        </div>

        <div className="mt-24 grid border border-line md:grid-cols-2">
          {works
            .filter((w) => !w.published)
            .map((w, i) => (
              <Link
                key={w.slug}
                href={`/works/${w.slug}`}
                className={`group flex flex-col justify-between gap-10 p-8 transition-colors hover:bg-ink-2 md:p-10 ${i === 0 ? "border-b border-line md:border-b-0 md:border-r" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="label">{w.industry}</span>
                  <span className="label flex items-center gap-2 text-cyan">
                    <span className="size-1.5 rounded-full bg-cyan" aria-hidden /> Case study in preparation
                  </span>
                </div>
                <div>
                  <h3 className="text-[clamp(1.6rem,2.6vw,2.4rem)] font-medium tracking-tight">{w.title}</h3>
                  <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mute">{w.services.join(" · ")}</p>
                </div>
                <ArrowUpRight className="size-5 text-mute transition-colors group-hover:text-fg" aria-hidden />
              </Link>
            ))}
        </div>

        <div className="mt-16 flex justify-center">
          <Link href="/works" className="btn btn-ghost">
            All work <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
