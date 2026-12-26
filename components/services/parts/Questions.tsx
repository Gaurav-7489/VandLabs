import type { Service } from "@/lib/content";
import { SplitHeading } from "@/components/motion";
import styles from "./Questions.module.css";

/** Questions as they are really asked, and what the work is made with. */
export function Questions({ s }: { s: Service }) {
  return (
    <section id="questions" aria-labelledby="faq" className={styles.questions}>
      <div className="container-x">
        <SplitHeading as="h2" id="faq" className="t-section" text="You might ask" />
        <div className={styles.list}>
          {s.faqs.map((f, i) => (
            <details key={f.q} name="faq" open={!i} className={styles.item}>
              <summary><span>{f.q}</span><i aria-hidden /></summary>
              <p className="t-lead">{f.a}</p>
            </details>
          ))}
        </div>
        <p data-words className={styles.tools}>
          {`We work with ${s.technologies.slice(0, -1).join(", ")} and ${s.technologies.at(-1)}.`.split(" ").map((w, i) => <span key={i} data-w>{i ? " " : ""}{w}</span>)}
        </p>
      </div>
    </section>
  );
}
