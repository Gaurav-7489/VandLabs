import { getWork, works } from "@/lib/content";
import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "A VandLabs case study";

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const w = getWork((await params).slug);
  return renderOg({
    eyebrow: w?.published ? "Case study" : "Case study in preparation",
    title: w?.title ?? "Work",
    sub: [w?.industry, w?.services.join(" · ")].filter(Boolean).join(" — "),
  });
}
