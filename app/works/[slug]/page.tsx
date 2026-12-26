import { notFound } from "next/navigation";
import { getWork, site, works } from "@/lib/content";
import { BhoomiCase } from "@/components/works/case/BhoomiCase";
import { SimplyesCase } from "@/components/works/case/SimplyesCase";
import { JsonLd, pageMetadata } from "@/lib/seo";

/* Every case study is told in the client's own material, so each has a page of its own. */
const STORIES = { "bhoomi-builders": BhoomiCase, simplyes: SimplyesCase };

export const dynamicParams = false;

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const w = getWork((await params).slug);
  if (!w) return {};
  return pageMetadata({ title: w.title, description: w.summary.slice(0, 180), path: `/works/${w.slug}`, noindex: !w.published, ownImage: true });
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getWork(slug);
  const Story = STORIES[slug as keyof typeof STORIES];
  if (!w || !Story) notFound();
  return (
    <>
      <Story />
      {w.published && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: w.title,
            description: w.summary,
            url: `${site.url}/works/${w.slug}`,
            image: w.cover ? `${site.url}${w.cover.src}` : undefined,
            creator: { "@type": "Organization", name: "VandLabs", url: site.url },
            about: w.industry,
            dateCreated: w.year,
          }}
        />
      )}
    </>
  );
}
