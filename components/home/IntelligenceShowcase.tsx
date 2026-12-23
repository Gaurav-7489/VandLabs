import Link from "next/link";
import { organizationalIntelligence as product } from "@/lib/content";
import styles from "./IntelligenceShowcase.module.css";

const FLOW = [
  ["Evidence", "Commitments spreadsheet"],
  ["Insight", "Rule-based risk detection"],
  ["Decision", "Review supporting evidence"],
  ["Approval", "Separate authorized reviewer"],
  ["Action", "Verified task creation"],
  ["Outcome", "Journal and audit history"],
] as const;

/** The platform's decision lifecycle as one line: a decision travels it from evidence to outcome. */
export function IntelligencePreview() {
  return (
    <figure className={`${styles.flow} text-fg`}>
      <ol>
        {FLOW.map(([name, detail], i) => (
          <li key={name} style={{ ["--i" as string]: i }}>
            <span className={styles.node} aria-hidden />
            <p className="text-[clamp(1.25rem,1.05rem+0.7vw,1.75rem)] font-[560] leading-none tracking-[-0.035em]">{name}</p>
            <p className="mt-1.5 text-[15px] leading-snug text-mute">{detail}</p>
          </li>
        ))}
      </ol>
      <figcaption className="demo-label mt-7">Decision lifecycle. Implemented workflow, illustrative</figcaption>
    </figure>
  );
}

export function IntelligenceShowcase() {
  return (
    <section data-theme="night" data-scene="data" data-ambient="0.55" aria-labelledby="org-intelligence-title" className="py-24 md:py-36">
      <div className="container-x grid gap-x-6 gap-y-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <p className="flex items-center gap-2.5 text-[17px] text-mute">
            <span className="size-2 rounded-full border border-current" aria-hidden />
            {product.status}
          </p>
          <h2 id="org-intelligence-title" className="t-section mt-5">{product.name}</h2>
          <p className="t-lead mt-6 max-w-[42ch] text-mute">{product.summary}</p>
          <p className="mt-5 max-w-[58ch] text-[15px] leading-[1.55] text-soft">{product.statusNote}</p>
          <Link href={`/products/${product.slug}`} className="btn btn-ghost mt-8">Explore the platform</Link>
        </div>
        <div className="lg:col-span-5 lg:col-start-8" data-reveal>
          <IntelligencePreview />
        </div>
      </div>
    </section>
  );
}
