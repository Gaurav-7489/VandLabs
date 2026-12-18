import { products } from "@/lib/content";
import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs product";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug) ?? products[0];
  return renderOg({ eyebrow: `Product · ${p.status}`, title: p.name, sub: p.line });
}
