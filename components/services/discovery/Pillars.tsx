import { discovery, discoveryTerms } from "@/lib/content";
import { SplitHeading } from "@/components/motion";
import styles from "./Pillars.module.css";

/** The five parts of Search and Discovery, each with the kinds of optimisation it covers and what they mean. */
export function Pillars() {
  return (
    <section id="pillars" aria-labelledby="pillars-title" className={`container-x ${styles.pillars}`}>
      <SplitHeading as="h2" id="pillars-title" className="t-section" text="Fifteen names, five jobs" />
      <p className="t-lead mt-6 max-w-[46ch] text-mute">{discovery.intro}</p>
      <ul className={styles.list}>
        {discovery.capabilities.map((c) => (
          <li key={c.id} id={c.id} className={styles.pillar} data-reveal="line">
            <div>
              <h3 className="t-h2">{c.title}</h3>
              <p>{c.body}</p>
            </div>
            <dl>
              {discoveryTerms[c.id].map((t) => (
                <div key={t.short}>
                  <dt>{t.short}</dt>
                  <dd><strong>{t.name}.</strong> {t.what}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}
