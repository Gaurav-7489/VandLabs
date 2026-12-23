import Link from "next/link";
import { organizationalIntelligence as product } from "@/lib/content";

const FLOW = [
  ["Evidence", "Commitments spreadsheet"],
  ["Insight", "Rule-based risk detection"],
  ["Decision", "Review supporting evidence"],
  ["Approval", "Separate authorized reviewer"],
  ["Action", "Verified task creation"],
  ["Outcome", "Journal and audit history"],
] as const;

export function IntelligencePreview() {
  return (
    <div className="font-sans text-fg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
        <span className="text-[15px] font-medium">Decision lifecycle</span>
        <span className="demo-label">Implemented workflow · illustrative</span>
      </div>
      <ol className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-2">
        {FLOW.map(([name, detail], i) => (
          <li key={name} className="flex gap-3 bg-ink p-4">
            <span className="font-mono text-accent">{String(i + 1).padStart(2, "0")}</span>
            <div><p className="font-medium">{name}</p><p className="mt-1 text-[14px] text-mute">{detail}</p></div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function IntelligenceShowcase() {
  return (
    <section data-theme="graphite" data-ambient="0.45" aria-labelledby="org-intelligence-title" className="py-20 md:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="t-eyebrow">In-house product · {product.status}</p>
          <h2 id="org-intelligence-title" className="t-section mt-4">{product.name}</h2>
          <p className="t-lead mt-5 text-mute">{product.summary}</p>
          <p className="mt-5 border-l-2 border-signal pl-4 text-[14px] text-mute">{product.statusNote}</p>
          <Link href={`/products/${product.slug}`} className="btn btn-primary mt-8">Explore the platform</Link>
        </div>
        <div className="theme-dark border border-line bg-ink-2 p-5 md:p-8 lg:col-span-7">
          <IntelligencePreview />
        </div>
      </div>
    </section>
  );
}
