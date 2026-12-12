import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { works } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Chapter 03: selected work, using only verified content. */
export function SelectedWork() {
  const published = works.filter((w) => w.published);
  const upcoming = works.filter((w) => !w.published);
  return (
    <section aria-labelledby="work-title" className="py-24 md:py-36">
      <div className="container-x">
        <SectionHead
          label="Selected work"
          id="work-title"
          title="Ideas made operational."
          sub="Brands made unmistakable."
          action={{ href: "/works", label: "View all projects" }}
        >
          Engagements where strategy, design and engineering come together around how the business actually works.
        </SectionHead>

        <div className="mt-16 grid gap-x-5 gap-y-20 md:mt-20 md:grid-cols-2">
          {published.map((w, i) => (
            <article key={w.slug} aria-labelledby={`work-${w.slug}`} className={i % 2 ? "md:mt-28" : ""}>
              <div className="flex items-end justify-between gap-4 pb-4">
                <div className="text-[clamp(1.2rem,1.6vw,1.45rem)] leading-[1.15] tracking-[-0.03em]">
                  <p className="text-soft">{w.industry}</p>
                  <h3 id={`work-${w.slug}`} className="uppercase text-fg">
                    {w.title}
                  </h3>
                </div>
                <Link href={`/works/${w.slug}`} className="btn btn-accent shrink-0" aria-label={`View project: ${w.title}`}>
                  View project
                </Link>
              </div>
              <Link
                href={`/works/${w.slug}`}
                className="group block overflow-hidden bg-ink-3"
                tabIndex={-1}
                aria-hidden
                data-reveal="clip"
                data-cursor="view"
                style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
              >
                {w.cover && (
                  <span className="block overflow-hidden" data-zoom>
                    <Image
                      src={w.cover.src}
                      alt=""
                      width={w.cover.width}
                      height={w.cover.height}
                      loading="eager"
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="aspect-[4/3] h-auto w-full object-cover transition-[transform,filter] duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                  </span>
                )}
              </Link>
              <div className="mt-4 h-px bg-fg/80" data-reveal="line" style={{ ["--reveal-delay" as string]: `${200 + i * 120}ms` }} aria-hidden />
              <dl>
                <div className="grid grid-cols-[7.5rem_1fr] border-b border-line py-3">
                  <dt className="label">Services</dt>
                  <dd className="mono-copy">{w.services.join(" · ")}</dd>
                </div>
                <div className="grid grid-cols-[7.5rem_1fr] border-b border-line py-3">
                  <dt className="label">Year</dt>
                  <dd className="mono-copy">{w.year ?? "—"}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        {upcoming.length > 0 && (
          <div className="mt-24">
            <div className="grid grid-cols-12 gap-4 border-b border-fg/80 pb-3">
              <p className="label col-span-7 flex items-center gap-2 text-fg md:col-span-6">
                <span className="size-1 rounded-full bg-fg" aria-hidden /> In preparation
              </p>
              <p className="label col-span-4 hidden items-center gap-2 text-fg md:col-span-3 md:flex">
                <span className="size-1 rounded-full bg-fg" aria-hidden /> Sector
              </p>
              <p className="label col-span-5 flex items-center justify-end gap-2 text-fg md:col-span-3">
                <span className="size-1 rounded-full bg-fg" aria-hidden /> Status
              </p>
            </div>
            <ul>
              {upcoming.map((w) => (
                <li key={w.slug} className="border-b border-line">
                  <Link href={`/works/${w.slug}`} className="row-fill group grid grid-cols-12 items-center gap-4 px-2 py-5 transition-[padding] duration-500 hover:px-4">
                    <span className="col-span-7 text-[16px] tracking-[-0.01em] md:col-span-6">{w.title}</span>
                    <span className="mono-copy col-span-3 hidden md:block">{w.industry}</span>
                    <span className="col-span-5 flex items-center justify-end gap-5 md:col-span-3">
                      <span className="label hidden sm:inline">Case study pending</span>
                      <Plus className="size-4 transition-transform duration-500 group-hover:rotate-90" strokeWidth={1.25} aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
