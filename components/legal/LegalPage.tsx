import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ReadAlong } from "./ReadAlong";
import styles from "./LegalPage.module.css";

export type Section = { title: string; id?: string; body: ReactNode };

/** Legal pages: the text is there at once, and a drawing beside it moves along with the reading. */
export function LegalPage({ title, updated, path, picture, intro, sections }: { title: string; updated: string; path: string; picture: ReactNode; intro: ReactNode; sections: Section[] }) {
  return (
    <article data-hero data-ambient="0" aria-labelledby="page-title" className={`container-x ${styles.page}`}>
      <ReadAlong className={styles.side}>
        <Breadcrumbs items={[{ label: title, href: path }]} />
        <div>
          <h1 id="page-title" className="t-display hero-in" style={{ ["--i" as string]: 1 }}>{title}</h1>
          <p className="hero-in mt-5 text-[16px] text-mute" style={{ ["--i" as string]: 2 }}>Last updated {updated}</p>
        </div>
        <div className={styles.picture} aria-hidden>{picture}</div>
      </ReadAlong>
      <div className={styles.text}>
        <p className="t-lead text-fg">{intro}</p>
        {sections.map((s) => (
          <section key={s.title} id={s.id}>
            <h2 className="t-h2">{s.title}</h2>
            {s.body}
          </section>
        ))}
      </div>
    </article>
  );
}
