import Link from "next/link";
import { organizationalIntelligence as product } from "@/lib/content";
import { Lifecycle } from "./Lifecycle";

/** Screen 6. The second product: what it is and where it stands, beside the way a decision takes through it. */
export function IntelligenceShowcase() {
  return (
    <section data-theme="night" data-scene="data" data-ambient="0.9" aria-labelledby="org-intelligence-title" className="py-24 md:py-36">
      <div className="container-x grid gap-x-6 gap-y-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 xl:col-span-5">
          <p className="flex items-center gap-2.5 text-[17px] text-mute">
            <span className="size-2 rounded-full border border-current" aria-hidden />
            {product.status}
          </p>
          <h2 id="org-intelligence-title" className="t-section mt-5">{product.name}</h2>
          <p className="t-lead mt-6 max-w-[42ch] text-mute">{product.summary}</p>
          <p className="mt-5 max-w-[58ch] text-[15px] leading-[1.55] text-soft">{product.statusNote}</p>
          <Link href={`/products/${product.slug}`} className="btn btn-ghost mt-8">Explore the platform</Link>
        </div>
        <div className="lg:col-span-6 lg:col-start-7" data-reveal>
          <Lifecycle />
        </div>
      </div>
    </section>
  );
}
