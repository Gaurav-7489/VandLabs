import Image from "next/image";
import Link from "next/link";
import { works } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Split } from "@/components/ui/Split";

/** Gallery frames from published case studies, interleaved by project. */
function frames() {
  const published = works.filter((w) => w.published);
  const out: { src: string; alt: string; width: number; height: number; slug: string; title: string }[] = [];
  for (let i = 0; i < 4; i++) {
    for (const w of published) {
      const g = w.gallery[i];
      if (g) out.push({ ...g, slug: w.slug, title: w.title });
    }
  }
  return out;
}

/** Published projects as two large covers, then a strip of project imagery that drifts with scroll. */
export function SelectedWork() {
  const published = works.filter((w) => w.published);
  const upcoming = works.filter((w) => !w.published);
  const strip = frames();

  return (
    <section data-theme="work" aria-labelledby="work-title" className="overflow-hidden pb-14 md:pb-24">
      <div className="container-x">
        <Eyebrow label="Selected work" />
        <div className="mt-10 flex flex-wrap items-end justify-between gap-6 md:mt-14">
          <h2 id="work-title" className="display text-[clamp(2.75rem,7vw,7rem)] leading-[0.9] tracking-[-0.06em]" data-reveal="split">
            <Split>Recent work.</Split>
          </h2>
          <Link href="/works" className="btn btn-ghost" data-reveal>
            All projects
          </Link>
        </div>

        <div className="mt-12 grid gap-x-5 gap-y-14 md:mt-16 md:grid-cols-2">
          {published.map((w, i) =>
            w.cover ? (
              <Link
                key={w.slug}
                href={`/works/${w.slug}`}
                className={`group block ${i === 1 ? "lg:mt-32" : ""}`}
                data-cursor="view"
              >
                <span className="block overflow-hidden bg-ink-2" data-reveal="clip" style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}>
                  <span className="block" data-zoom>
                    <Image
                      src={w.cover.src}
                      alt={w.cover.alt}
                      width={w.cover.width}
                      height={w.cover.height}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="aspect-[4/5] h-auto w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
                    />
                  </span>
                </span>
                <span className="mt-5 flex items-baseline justify-between gap-4">
                  <span className="text-[clamp(1.6rem,2.8vw,2.6rem)] font-semibold leading-none tracking-[-0.045em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
                    {w.title}
                  </span>
                  <span className="label shrink-0">
                    {w.industry} {w.year ? `· ${w.year}` : ""}
                  </span>
                </span>
                <span className="mt-3 flex items-center justify-between gap-4 border-t border-line pt-3">
                  <span className="text-[15px] text-mute">{w.services.join(" · ")}</span>
                  <span className="shrink-0 text-[15px] font-medium text-accent transition-transform duration-500 group-hover:translate-x-1">View case study →</span>
                </span>
              </Link>
            ) : null,
          )}
        </div>
      </div>

      {/* imagery strip: drifts sideways with scroll, swipeable on touch */}
      <div className="mt-12 overflow-x-auto [scrollbar-width:none] md:mt-16 md:overflow-visible" aria-label="More from these projects">
        <div className="flex w-max gap-4 md:ml-[6vw] md:gap-5" data-drift="-14">
          {strip.map((f) => (
            <Link key={f.src} href={`/works/${f.slug}`} className="group block w-[70vw] shrink-0 overflow-hidden bg-ink-2 sm:w-[42vw] lg:w-[26vw]" data-cursor="view">
              <Image
                src={f.src}
                alt={f.alt}
                width={f.width}
                height={f.height}
                sizes="(min-width: 1024px) 26vw, 70vw"
                className="aspect-[4/3] h-auto w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
              />
            </Link>
          ))}
        </div>
      </div>

      {upcoming.length > 0 && (
        <div className="container-x mt-10 md:mt-12">
          <p className="label flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="flex items-center gap-2 text-fg">
              <span className="size-1.5 bg-accent" aria-hidden /> In progress
            </span>
            {upcoming.map((w) => (
              <Link key={w.slug} href={`/works/${w.slug}`} className="link-underline hover:text-fg">
                {w.title}
              </Link>
            ))}
          </p>
        </div>
      )}
    </section>
  );
}
