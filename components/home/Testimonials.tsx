import Link from "next/link";
import { testimonials, works } from "@/lib/content";

/** Screen 8. Client words exactly as given, set editorially, each linked to the project it refers to. */
export function Testimonials() {
  return (
    <section data-theme="paper" aria-labelledby="voices-title" className="py-20 md:py-28">
      <div className="container-x">
        <p className="t-eyebrow">Clients</p>
        <h2 id="voices-title" className="t-section mt-4 max-w-[16ch]">
          In their words.
        </h2>
        <div className="mt-12 grid gap-16 lg:mt-16 lg:grid-cols-2 lg:gap-[clamp(2rem,5vw,6rem)]">
          {testimonials.map((t, i) => {
            const work = works.find((w) => w.client === t.company && w.published);
            return (
              <figure key={t.name} className={i ? "lg:pt-24" : ""} data-reveal style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}>
                <blockquote className="hang text-[clamp(1.375rem,1.1rem+1vw,2.125rem)] font-medium leading-[1.28] tracking-[-0.025em]">
                  <span className="text-accent">“</span>
                  {t.quote}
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
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
