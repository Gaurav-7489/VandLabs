import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { works, type Work } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";
import { Split } from "@/components/ui/Split";

function Meta({ w }: { w: Work }) {
  return (
    <dl className="border-t border-line">
      <div className="grid grid-cols-[7rem_1fr] border-b border-line py-3">
        <dt className="label">Services</dt>
        <dd className="mono-copy">{w.services.join(" · ")}</dd>
      </div>
      <div className="grid grid-cols-[7rem_1fr] border-b border-line py-3">
        <dt className="label">Year</dt>
        <dd className="mono-copy">{w.year ?? "—"}</dd>
      </div>
    </dl>
  );
}

/** Cover image that opens with a mask wipe, zooms with scroll and scales on hover. */
function Cover({ w, image, ratio, sizes, delay = 0, variant = "clip" }: { w: Work; image: NonNullable<Work["cover"]>; ratio: string; sizes: string; delay?: number; variant?: "clip" | "clip-x" }) {
  return (
    <Link
      href={`/works/${w.slug}`}
      className="group relative block overflow-hidden bg-ink-3"
      tabIndex={-1}
      aria-hidden
      data-reveal={variant}
      data-cursor="view"
      style={{ ["--reveal-delay" as string]: `${delay}ms` }}
    >
      <span className="block overflow-hidden" data-zoom>
        <Image
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          loading="eager"
          sizes={sizes}
          className={`${ratio} h-auto w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]`}
        />
      </span>
    </Link>
  );
}

function Title({ w, n }: { w: Work; n: number }) {
  return (
    <div>
      <p className="label flex items-center gap-3">
        <span className="text-accent">{String(n).padStart(2, "0")}</span>
        {w.industry}
      </p>
      <h3 id={`work-${w.slug}`} className="display mt-3 text-[clamp(2.25rem,5vw,4.75rem)] uppercase leading-[0.9] tracking-[-0.055em]" data-reveal="split">
        <Split>{w.title}</Split>
      </h3>
    </div>
  );
}

/** Chapter 03: selected work. Each published project gets its own composition; only verified content. */
export function SelectedWork() {
  const published = works.filter((w) => w.published);
  const upcoming = works.filter((w) => !w.published);
  return (
    <section aria-labelledby="work-title" className="py-24 md:py-40 lg:py-48">
      <div className="container-x">
        <SectionHead
          index="03"
          label="Selected work"
          id="work-title"
          title="Ideas made operational."
          sub="Brands made unmistakable."
          action={{ href: "/works", label: "View all projects" }}
        >
          Engagements where strategy, design and engineering come together around how the business actually works.
        </SectionHead>

        <div className="mt-20 flex flex-col gap-28 md:mt-28 md:gap-44">
          {published.map((w, i) => {
            const detail = w.gallery[1] ?? w.gallery[0];
            return (
              <article key={w.slug} aria-labelledby={`work-${w.slug}`} className="grid gap-6 lg:grid-cols-12 lg:gap-x-6">
                {i % 2 === 0 ? (
                  <>
                    {/* A: full-bleed cinematic cover, title set across the top */}
                    <div className="flex flex-wrap items-end justify-between gap-6 lg:col-span-12">
                      <Title w={w} n={i + 1} />
                      <Link href={`/works/${w.slug}`} className="btn btn-accent shrink-0" aria-label={`View project: ${w.title}`}>
                        View project
                      </Link>
                    </div>
                    {w.cover && (
                      <div className="lg:col-span-12">
                        <Cover w={w} image={w.cover} ratio="aspect-[4/3] md:aspect-[21/9]" sizes="100vw" />
                      </div>
                    )}
                    <div className="lg:col-span-5">
                      <Meta w={w} />
                    </div>
                    {detail && (
                      <div className="hidden lg:col-span-3 lg:col-start-10 lg:block" data-parallax="-0.06">
                        <Cover w={w} image={detail} ratio="aspect-[4/3]" sizes="25vw" delay={200} variant="clip-x" />
                        <p className="fig mt-2">Detail — {w.title}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {/* B: offset portrait composition, info column on the left */}
                    <div className="flex flex-col justify-between gap-8 lg:col-span-4">
                      <Title w={w} n={i + 1} />
                      {detail && (
                        <div className="hidden lg:block" data-parallax="0.08">
                          <Cover w={w} image={detail} ratio="aspect-[4/5]" sizes="30vw" delay={150} variant="clip-x" />
                          <p className="fig mt-2">Detail — {w.title}</p>
                        </div>
                      )}
                      <div className="flex flex-col gap-6">
                        <Meta w={w} />
                        <Link href={`/works/${w.slug}`} className="btn btn-accent self-start" aria-label={`View project: ${w.title}`}>
                          View project
                        </Link>
                      </div>
                    </div>
                    {w.cover && (
                      <div className="lg:col-span-8 lg:pt-24">
                        <Cover w={w} image={w.cover} ratio="aspect-[4/3] lg:aspect-[5/6]" sizes="(min-width: 1024px) 66vw, 100vw" />
                      </div>
                    )}
                  </>
                )}
              </article>
            );
          })}
        </div>

        {upcoming.length > 0 && (
          <div className="mt-24 md:mt-36">
            <div className="grid grid-cols-12 gap-4 border-b border-fg pb-3">
              <p className="label col-span-7 flex items-center gap-2 text-fg md:col-span-6">
                <span className="size-1.5 bg-accent" aria-hidden /> In preparation
              </p>
              <p className="label col-span-4 hidden items-center gap-2 text-fg md:col-span-3 md:flex">Sector</p>
              <p className="label col-span-5 flex items-center justify-end gap-2 text-fg md:col-span-3">Status</p>
            </div>
            <ul>
              {upcoming.map((w) => (
                <li key={w.slug} className="border-b border-line">
                  <Link href={`/works/${w.slug}`} className="row-fill group grid grid-cols-12 items-center gap-4 px-2 py-5 transition-[padding] duration-500 hover:px-4">
                    <span className="col-span-7 text-[clamp(1.05rem,1.6vw,1.5rem)] font-medium tracking-[-0.03em] md:col-span-6">{w.title}</span>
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
