import { IntelligencePreview } from "@/components/home/IntelligenceShowcase";
import Link from "next/link";
import { products } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ProductPreview } from "@/components/home/ProductPreview";
import { Contact as FinalCta } from "@/components/home/Contact";
import { ProductHeroVisual } from "@/components/products/ProductHeroVisual";
import { DottedWave } from "@/components/products/DottedWave";

export const metadata = pageMetadata({
  title: "Products",
  description: "Software VandLabs designs, builds and runs itself, including Automotive Intelligence and an organizational intelligence platform.",
  path: "/products",
  ownImage: true,
});

export default function ProductsPage() {
  return (
    <>
      <PageHero
        theme="graphite"
        label="Products"
        title="Software we build for real operations."
        intro="Alongside client work, VandLabs builds its own products. They are where our Studio and Intelligence work meets in one system."
        crumbs={[{ label: "Products", href: "/products" }]}
        aside={<ProductHeroVisual />}
      />
      {/* The bottom padding holds the dotted wave's own band, clear of the cards above. */}
      <section
        data-theme="graphite"
        aria-label="Products"
        className="relative pb-[calc(var(--wave-h)+2.5rem)]"
        style={{ ["--wave-h" as string]: "clamp(110px, 11vw, 170px)" }}
      >
        <div className="container-x">
          {products.map((p) => (
            <article key={p.slug} className="mb-6 grid overflow-hidden border border-line lg:grid-cols-12">
              <div className="flex flex-col gap-6 p-6 md:p-10 lg:col-span-5">
                <p className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex h-7 items-center gap-2 border border-line-2 px-2.5 font-mono text-[12px] font-medium uppercase tracking-[0.06em]">
                    <span className="size-1.5 rounded-full bg-signal" aria-hidden />
                    {p.status}
                  </span>
                </p>
                <h2 className="t-h2">{p.name}</h2>
                <p className="t-body text-mute">{p.summary}</p>
                <Link href={`/products/${p.slug}`} className="btn btn-primary mt-auto self-start">
                  Explore {p.short}
                </Link>
              </div>
              <div className="border-t border-line bg-ink-2 p-4 md:p-6 lg:col-span-7 lg:border-l lg:border-t-0">
                {p.slug === "automotive-intelligence" ? <ProductPreview /> : <IntelligencePreview />}
              </div>
            </article>
          ))}
        </div>
        <DottedWave />
      </section>
      <FinalCta />
    </>
  );
}
