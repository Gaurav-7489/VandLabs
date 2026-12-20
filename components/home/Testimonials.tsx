import Link from "next/link";
import { testimonials, works } from "@/lib/content";
import { Item, Reveal, SplitHeading, Stagger } from "@/components/motion";
import { ScrollWords } from "@/components/ui/ScrollWords";

/** Screen 8. Client words exactly as given, set editorially, each linked to the project it refers to. */
export function Testimonials() {
  return (
    <section data-theme="paper" aria-labelledby="voices-title" className="py-20 md:py-28">
      <div className="container-x">
        <Reveal as="p" y={12} className="t-eyebrow">Clients</Reveal>
        <SplitHeading as="h2" id="voices-title" className="t-section mt-4 max-w-[16ch]" text="In their words." />
        <Stagger as="div" gap={0.15} className="mt-12 grid gap-16 lg:mt-16 lg:grid-cols-2 lg:gap-[clamp(2rem,5vw,6rem)]">
          {testimonials.map((t, i) => {
            const work = works.find((w) => w.client === t.company && w.published);
            return (
              <Item as="figure" y={40} key={t.name} className={i ? "lg:pt-24" : ""}>
                <blockquote>
                  <ScrollWords
                    text={t.quote}
                    className="hang text-[clamp(1.375rem,1.1rem+1vw,2.125rem)] font-medium leading-[1.28] tracking-[-0.025em]"
                    before={<span className="text-accent" aria-hidden>“</span>}
                    after={<span className="text-accent" aria-hidden>”</span>}
                  />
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
