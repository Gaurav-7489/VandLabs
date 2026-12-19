import Image from "next/image";
import Link from "next/link";
import { works } from "@/lib/content";
import { Split } from "@/components/ui/Split";

/** Real project imagery from published case studies, interleaved by project. */
function frames() {
  const published = works.filter((w) => w.published);
  const out: { src: string; alt: string; width: number; height: number; slug: string; title: string; n: number }[] = [];
  for (let i = 0; i < 4; i++) {
    for (const w of published) {
      const g = w.gallery[i];
      if (g) out.push({ ...g, slug: w.slug, title: w.title, n: out.length + 1 });
    }
  }
  return out;
}

/**
 * "In the field": two filmstrips of project imagery that drift in opposite directions as the page
 * scrolls. Nothing is pinned, so scrolling stays natural; on touch the strips can also be swiped.
 */
export function FieldGallery() {
  const items = frames();
  const rows = [items.filter((_, i) => i % 2 === 0), items.filter((_, i) => i % 2 === 1)];

  return (
    <section aria-labelledby="field-title" className="relative overflow-hidden border-y border-line bg-ink-2 py-24 md:py-36 lg:py-44">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <h2 id="field-title" className="display text-[clamp(2.4rem,5vw,4.75rem)] leading-[0.92] tracking-[-0.055em]" data-reveal="split">
          <span className="block">
            <Split>In the field.</Split>
          </span>
          <span className="block text-soft">
            <Split offset={3}>Real work, real places.</Split>
          </span>
        </h2>
        <p className="label max-w-[30ch] md:text-right">Scroll to move through the reel — imagery from published case studies</p>
      </div>

      <div className="mt-12 flex flex-col gap-4 md:mt-16 md:gap-5">
        {rows.map((row, r) => (
          <div key={r} className="overflow-x-auto [scrollbar-width:none] md:overflow-visible">
            <div className={`flex w-max gap-4 md:gap-5 ${r ? "md:-ml-[22vw]" : "md:ml-[4vw]"}`} data-drift={r ? "12" : "-12"}>
              {row.map((f) => (
                <Link key={f.src} href={`/works/${f.slug}`} className="group block w-[72vw] shrink-0 sm:w-[44vw] lg:w-[30vw]" data-cursor="view">
                  <figure>
                    <div className="overflow-hidden bg-ink-3" data-reveal="clip">
                      <Image
                        src={f.src}
                        alt={f.alt}
                        width={f.width}
                        height={f.height}
                        loading="eager"
                        sizes="(min-width: 1024px) 30vw, 72vw"
                        className="aspect-[16/10] h-auto w-full object-cover grayscale-[40%] transition-[transform,filter] duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-hover:grayscale-0"
                      />
                    </div>
                    <figcaption className="mt-2.5 flex items-center justify-between">
                      <span className="mono-copy">{f.title}</span>
                      <span className="font-mono text-[12px] text-accent">{String(f.n).padStart(2, "0")}</span>
                    </figcaption>
                  </figure>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
