import type { ComponentType } from "react";
import { notFound } from "next/navigation";
import { products, site } from "@/lib/content";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { AutomotivePage } from "@/components/products/automotive/AutomotivePage";
import { OrganizationalPage } from "@/components/products/organizational/OrganizationalPage";
import { SalesBuddyPage } from "@/components/products/sales-buddy/SalesBuddyPage";

/** Every product tells its own story, so every product has its own page. */
const PAGES: Record<string, ComponentType> = {
  "automotive-intelligence": AutomotivePage,
  "organizational-intelligence": OrganizationalPage,
  "sales-buddy": SalesBuddyPage,
};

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
  const Page = PAGES[slug];
  if (!p || !Page) notFound();
  return (
    <>
      <Page />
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
