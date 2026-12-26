import type { Stand as Row } from "@/lib/content";
import { Reveal, SplitHeading } from "@/components/motion";
import styles from "./Stand.module.css";

/** Where a product stands: a whole line for what is done, a broken one for what is not. */
export function Stand({ rows, title = "Where it stands today", id = "stand-title" }: { rows: Row[]; title?: string; id?: string }) {
  return (
    <section aria-labelledby={id} className={styles.stand} data-ambient="0.4">
      <div className="container-x">
        <SplitHeading as="h2" id={id} className="t-section" text={title} />
      </div>
      <ul>
        {rows.map((r) => (
          <li key={r.title} className={styles.row}>
            <div className={styles.line} data-kind={r.kind} aria-hidden />
            <Reveal className={`container-x ${styles.words}`}>
              <h3 className="t-h2">{r.title}</h3>
              <p className="t-lead">{r.body}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
