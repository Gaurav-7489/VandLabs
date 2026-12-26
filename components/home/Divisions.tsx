import Image from "next/image";
import Link from "next/link";
import { divisions } from "@/lib/content";
import { Reveal, SplitHeading } from "@/components/motion";
import styles from "./Divisions.module.css";

const SIDES = [
  { key: "studio" as const, image: "/images/divisions/studio-plane.webp", day: "/images/divisions/studio-plane-day.webp", alt: "A folded white paper plane rising out of a laptop screen", cta: "Explore Studio" },
  { key: "intelligence" as const, image: "/images/divisions/intelligence-tree.webp", day: "/images/divisions/intelligence-tree-day.webp", alt: "A tree of glowing circuit traces growing out of a processor, lit in blue", cta: "Explore Intelligence" },
];

/** The way from one to the other: it leaves the nose of the plane and lands in the crown of the tree. */
const PATH = "M352 262 C 430 300, 470 356, 560 322 S 690 150, 772 214";
/** By day the plane and the tree stand differently: from the wing over to the crown. */
const DAY_PATH = "M393 158 C 440 70, 520 40, 622 96";

/**
 * Screen 3. Two environments side by side. Studio's plane and Intelligence's tree share the floor
 * they stand on, and a line of light carries what one makes into what the other runs. Pointing at a side
 * turns the light toward it.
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

      <div className={styles.stage} data-reveal>
        {SIDES.map((p) => {
          const d = divisions[p.key];
          return (
            <article key={p.key} className={`${styles.side} ${styles[p.key]}`}>
              <div className={styles.picture}>
                <div className={`${styles.light} ${styles.night} ${p.key === "intelligence" ? "sapphire-light" : ""}`}>
                  <Image loading="lazy" src={p.image} alt={p.alt} fill sizes="(min-width: 768px) 56vw, 100vw" className="object-cover" />
                </div>
                <div className={`${styles.light} ${styles.day}`}>
                  <Image loading="lazy" src={p.day} alt={p.alt} fill sizes="(min-width: 768px) 56vw, 100vw" className="object-cover" />
                </div>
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
        <svg className={styles.bridge} viewBox="0 0 1000 440" preserveAspectRatio="none" aria-hidden>
          {[PATH, DAY_PATH].map((d, i) => (
            <g key={d} className={i ? styles.day : styles.night}>
              <path className="draw" d={d} pathLength={1200} />
              <path className={styles.signal} d={d} pathLength={1} />
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
