import Link from "next/link";
import { testimonials, works } from "@/lib/content";
import { SplitHeading } from "@/components/motion";
import { Voice } from "./voices/Voice";
import styles from "./voices/Voices.module.css";

/** What each of them does, for the picture built from their words. */
const THINGS: Record<string, "house" | "check"> = { "Bhoomi Builders": "house", SimplYes: "check" };

/** Screen 8. Client words exactly as given, each linked to the project it refers to, and written on what they do. */
export function Testimonials() {
  return (
    <section data-tone="paper" data-scene="wave" data-ambient="0.35" aria-labelledby="voices-title" className="relative overflow-hidden py-24 md:py-32">
      <div className="container-x">
        <SplitHeading as="h2" id="voices-title" className="t-section max-w-[16ch]" text="In their words." />
      </div>
      <div className={styles.voices}>
        {testimonials.map((t) => {
          const work = works.find((w) => w.client === t.company && w.published);
          return (
            <Voice key={t.name} quote={t.quote} thing={THINGS[t.company] ?? "check"}>
              <figcaption className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
                <span>
                  <span className="block text-[16px] font-semibold">{t.name}</span>{" "}
                  <span className="block text-[15px] text-mute">
                    {t.role}, {t.company}
                  </span>
                </span>{" "}
                {work ? (
                  <Link href={`/works/${work.slug}`} className="text-link">
                    See the project <span className="arrow" aria-hidden>↗</span>
                  </Link>
                ) : null}
              </figcaption>
            </Voice>
          );
        })}
      </div>
    </section>
  );
}
