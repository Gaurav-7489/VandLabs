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
      {/* The bottom padding holds the dotted wave's own band, clear of the products above. */}
      <section
        data-theme="graphite"
        aria-label="Products"
        className="relative overflow-hidden pb-[calc(var(--wave-h)+2.5rem)]"
        style={{ ["--wave-h" as string]: "clamp(110px, 11vw, 170px)" }}
      >
        <div className="container-x">
          {products.map((p) => (
            <article key={p.slug} className="grid items-center gap-x-6 gap-y-10 border-t border-line py-14 md:py-24 lg:grid-cols-12">
              <div className={p.slug === "automotive-intelligence" ? "lg:order-2 lg:col-span-8 lg:-mr-[4vw]" : "lg:order-2 lg:col-span-5 lg:col-start-8"} data-reveal>
                {p.slug === "automotive-intelligence" ? <ProductPreview /> : <IntelligencePreview />}
              </div>
              <div className={p.slug === "automotive-intelligence" ? "lg:order-1 lg:col-span-4" : "lg:order-1 lg:col-span-6"}>
                <p className="flex items-center gap-2.5 text-[17px] text-mute">
                  <span className="size-2 rounded-full bg-signal" aria-hidden />
                  {p.status}
                </p>
                <h2 className="t-h2 mt-4">{p.name}</h2>
                <p className="t-body mt-5 text-mute">{p.summary}</p>
                <Link href={`/products/${p.slug}`} className="btn btn-primary mt-8">
                  Explore {p.short}
                </Link>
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
