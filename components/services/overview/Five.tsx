import Link from "next/link";
import { discovery, divisions, services } from "@/lib/content";
import styles from "./Five.module.css";

/** All six in words, by the half of the studio that does them. */
export function Five() {
  return (
    <section id="five" aria-labelledby="five-title" className={styles.five}>
      <h2 id="five-title" className="sr-only">All six services</h2>
      {(["studio", "intelligence"] as const).map((d) => (
        <div key={d} className={`container-x ${styles.half}`}>
          <div className={styles.name}>
            <h3 className="t-h2">{d === "studio" ? "Studio" : "Intelligence"}</h3>
            <p>{divisions[d].line}</p>
            <Link href={`/${d}`} className="text-link">About {d === "studio" ? "Studio" : "Intelligence"} <span className="arrow" aria-hidden>↗</span></Link>
          </div>
          <ul>
            {[...services, discovery].filter((s) => s.division === d).map((s) => (
              <li key={s.slug} data-reveal="line">
                <h4><Link href={`/services/${s.slug}`}>{s.title}<span className="arrow" aria-hidden>↗</span></Link></h4>
                <p>{s.intro}</p>
                <ul>{s.capabilities.map((c) => <li key={c.id}><Link href={`/services/${s.slug}#${c.id}`} className="link-underline">{c.title}</Link></li>)}</ul>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
