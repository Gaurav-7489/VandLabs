import Link from "next/link";
import { getService, services } from "@/lib/content";
import { MorphField } from "@/components/visual/MorphField";
import { SERVICE_SHAPE } from "@/components/services/shapes";
import styles from "./Next.module.css";

/** Where to go from here: the two services this one is most often combined with. */
export function Next({ related, from }: { related: string[]; from: string }) {
  const all = related.map(getService).filter((x): x is (typeof services)[number] => !!x && x.slug !== from);
  return (
    <section aria-labelledby="related" className={styles.next}>
      <h2 id="related" className="container-x t-lead">Often combined with</h2>
      <ul>
        {all.map((r) => (
          <li key={r.slug}>
            <Link href={`/services/${r.slug}`} className={styles.link}>
              <MorphField {...SERVICE_SHAPE[r.slug]} className={styles.field} />
              <span className={`container-x ${styles.words}`}>
                <span className="t-display">{r.title}</span>{" "}
                <span className="t-lead">{r.proposition} <span className="arrow" aria-hidden>↗</span></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
