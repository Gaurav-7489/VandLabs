import { MorphField } from "@/components/visual/MorphField";
import { IntelligencePreview } from "@/components/home/IntelligenceShowcase";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products, site } from "@/lib/content";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ProductPreview } from "@/components/home/ProductPreview";
import { ProductWalkthrough } from "@/components/home/ProductWalkthrough";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Item, SplitHeading, Stagger } from "@/components/motion";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata({ title: p.name, description: `${p.line} ${p.summary}`.slice(0, 200), path: `/products/${p.slug}`, ownImage: true });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <>
      <PageHero
        theme="graphite"
        label={p.status}
        title={p.name}
        intro={p.summary}
        crumbs={[
          { label: "Products", href: "/products" },
          { label: p.short, href: `/products/${p.slug}` },
        ]}
        aside={
          <div className={p.slug === "automotive-intelligence" ? "lg:-mr-[4vw]" : "lg:pl-10 lg:pt-4"}>
            {p.slug === "automotive-intelligence" ? <ProductPreview compact /> : <MorphField shape="agents" label="Records entering a network and leaving it as an orderly sequence" className="h-[70vw] max-h-[460px] text-fg" />}
          </div>
        }
      >
        <p className="mt-6 max-w-[48ch] text-[15px] leading-[1.55] text-mute">{p.statusNote}</p>
        <div className="btn-row mt-9">
          <Link href={`/contact?service=${p.slug}`} className="btn btn-primary">
            Talk to us about it
          </Link>
          <a href="#walkthrough" className="btn btn-ghost btn-down">
            See how it works
          </a>
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Open deployed web app</a>
        </div>
      </PageHero>

      <section data-theme="graphite" aria-labelledby="problems" className="py-20 md:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SplitHeading as="h2" id="problems" className="t-h2 max-w-[16ch]" text={p.problemHeading} />
          </div>
          <Stagger as="ul" gap={0.08} className="columns sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {p.problems.map((x) => (
              <Item as="li" key={x.title}>
                <h3 className="text-[20px] font-[560] leading-tight tracking-[-0.03em]">{x.title}</h3>
                <p className="mt-2 text-[16px] leading-[1.5] text-mute">{x.body}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <div id="walkthrough" className="scroll-mt-16">
        {p.slug === "automotive-intelligence" ? <ProductWalkthrough /> : (
          <section data-theme="graphite" aria-labelledby="lifecycle" className="container-x grid gap-10 py-20 md:py-32 lg:grid-cols-12">
            <h2 id="lifecycle" className="t-section lg:col-span-6">From evidence to outcome.</h2>
            <div className="lg:col-span-5 lg:col-start-8">
              <IntelligencePreview />
            </div>
          </section>
        )}
      </div>

      <section data-theme="graphite" aria-labelledby="capabilities" className="py-20 md:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SplitHeading as="h2" id="capabilities" className="t-h2 max-w-[16ch]" text="What the platform supports." />
          </div>
          <Stagger as="ul" gap={0.08} className="columns sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {p.capabilities.map((c) => (
              <Item as="li" key={c.title}>
                <h3 className="text-[20px] font-[560] leading-tight tracking-[-0.03em]">{c.title}</h3>
                <p className="mt-2 text-[16px] leading-[1.5] text-mute">{c.body}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <FinalCta />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: p.name,
          applicationCategory: "BusinessApplication",
          description: p.summary,
          url: `${site.url}/products/${p.slug}`,
          creator: { "@type": "Organization", name: "VandLabs", url: site.url },
        }}
      />
    </>
  );
}
