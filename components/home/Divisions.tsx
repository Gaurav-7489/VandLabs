import Image from "next/image";
import Link from "next/link";
import { divisions } from "@/lib/content";
import { Reveal, SplitHeading } from "@/components/motion";
import { Crossing } from "./Crossing";
import styles from "./Divisions.module.css";

const SIDES = [
  { key: "studio" as const, image: "/images/divisions/studio-plane.webp", day: "/images/divisions/studio-plane-day.webp", alt: "A folded white paper plane rising out of a laptop screen", cta: "Explore Studio" },
  { key: "intelligence" as const, image: "/images/divisions/intelligence-tree.webp", day: "/images/divisions/intelligence-tree-day.webp", alt: "A tree of glowing circuit traces growing out of a processor, lit in blue", cta: "Explore Intelligence" },
];

/**
 * Screen 3. Two environments side by side. A plane leaves Studio's screen and lands in Intelligence's tree,
 * which lights up from there (Crossing): what one makes, the other runs. Pointing at a side turns the light
 * toward it.
 */
export function Divisions() {
  return (
    <section data-scene="structure" data-ambient="0.55" aria-labelledby="divisions-title" className={styles.section}>
      <div className="container-x relative z-[2] pt-24 md:pt-32">
        <div className="grid gap-6 lg:grid-cols-12">
          <SplitHeading as="h2" id="divisions-title" className="t-section lg:col-span-7" text="Design meets intelligence." />
          <Reveal as="p" delay={0.12} className="t-lead text-mute lg:col-span-4 lg:col-start-9 lg:self-end">
            Studio shapes how a business is seen and used. Intelligence improves how it runs. Most projects need both, so both sit in the same team.
          </Reveal>
        </div>
      </div>

      <Crossing className={styles.stage}>
        {SIDES.map((p) => {
          const d = divisions[p.key];
          return (
            <article key={p.key} className={`${styles.side} ${styles[p.key]}`}>
              <div className={styles.picture} {...(p.key === "studio" ? { "data-from": "0.5 0.56" } : { "data-to": "0.47 0.42" })}>
                {/* the tree is there twice: before anything has arrived, and lit */}
                {(p.key === "studio" ? [""] : [styles.waits, styles.lit]).map((state, i) => (
                  <div key={state} className={state || undefined}>
                    <div className={`${styles.light} ${styles.night} ${p.key === "intelligence" ? "sapphire-light" : ""}`}>
                      <Image loading="lazy" src={p.image} alt={i ? "" : p.alt} fill sizes="(min-width: 768px) 56vw, 100vw" className="object-cover" />
                    </div>
                    <div className={`${styles.light} ${styles.day}`}>
                      <Image loading="lazy" src={p.day} alt={i ? "" : p.alt} fill sizes="(min-width: 768px) 56vw, 100vw" className="object-cover" />
                    </div>
                  </div>
                ))}
              </div>
              <div className={styles.copy}>
                <h3 className="t-h2">{d.name}</h3>
                <p className="mt-3 max-w-[38ch] text-[18px] leading-[1.45] text-mute">{d.line}</p>
                <ul className="mt-4 flex max-w-[46ch] flex-wrap gap-x-4 gap-y-1 text-[15px] text-soft" aria-label={`${d.name} disciplines`}>
                  {d.disciplines.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <Link href={`/${p.key}`} className="btn btn-ghost mt-7">
                  {p.cta}
                </Link>
              </div>
            </article>
          );
        })}
      </Crossing>
    </section>
  );
}
