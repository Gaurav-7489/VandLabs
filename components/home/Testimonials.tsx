import Link from "next/link";
import { testimonials, works } from "@/lib/content";
import { Item, SplitHeading, Stagger } from "@/components/motion";

/** Screen 8. Client words exactly as given, set editorially, each linked to the project it refers to. */
export function Testimonials() {
  return (
    <section data-tone="paper" data-scene="wave" data-ambient="0.5" aria-labelledby="voices-title" className="py-24 md:py-40">
      <div className="container-x">
        <SplitHeading as="h2" id="voices-title" className="t-section max-w-[16ch]" text="In their words." />
        <Stagger as="div" gap={0.15} className="mt-12 grid gap-16 lg:mt-16 lg:grid-cols-2 lg:gap-[clamp(2rem,5vw,6rem)]">
          {testimonials.map((t, i) => {
            const work = works.find((w) => w.client === t.company && w.published);
            return (
              <Item as="figure" y={40} key={t.name} className={i ? "lg:pt-24" : ""}>
                <blockquote data-words className="hang text-[clamp(1.5rem,1.1rem+1.35vw,2.625rem)] font-[500] leading-[1.18] tracking-[-0.035em]">
                  <span className="text-accent">“</span>
                  {t.quote.split(" ").map((w, k) => <span key={k} data-w>{k ? " " : ""}{w}</span>)}
                  <span className="text-accent">”</span>
                </blockquote>
                <figcaption className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
                  <span>
                    <span className="block text-[16px] font-semibold">{t.name}</span>
                    <span className="block text-[15px] text-mute">
                      {t.role}, {t.company}
                    </span>
                  </span>
                  {work ? (
                    <Link href={`/works/${work.slug}`} className="text-link">
                      See the project <span className="arrow" aria-hidden>↗</span>
                    </Link>
                  ) : null}
                </figcaption>
              </Item>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
