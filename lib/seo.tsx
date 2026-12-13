import type { Metadata } from "next";
import { site } from "./content";

export function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const url = `${site.url}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} — VandLabs`,
      description,
      url,
      siteName: "VandLabs",
      type: "website",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: { card: "summary_large_image", title: `${title} — VandLabs`, description },
  };
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "VandLabs",
  legalName: "VandLabs Studio",
  url: site.url,
  logo: `${site.url}/brand/mark-512.png`,
  email: site.email,
  description: site.description,
  address: { "@type": "PostalAddress", addressRegion: "WY", addressCountry: "US" },
  department: [
    { "@type": "Organization", name: "VandLabs Studio" },
    { "@type": "Organization", name: "VandLabs Automotive Intelligence" },
  ],
};
