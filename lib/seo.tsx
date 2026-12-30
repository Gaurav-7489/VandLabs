import type { Metadata } from "next";
import { site } from "./content";
import { clip } from "./text";

/** Stable identifiers so schema.org entities on different pages refer to the same thing. */
export const ORGANIZATION_ID = `${site.url}/#organization`;
export const WEBSITE_ID = `${site.url}/#website`;

export function pageMetadata({
  title,
  description,
  path,
  image = "/opengraph-image",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const url = `${site.url}${path}`;
  const desc = clip(description, 160);
  return {
    title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} — VandLabs`,
      description: desc,
      url,
      siteName: "VandLabs",
      type: "website",
      locale: "en_US",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: `${title} — VandLabs`, description: desc, images: [image] },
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
  "@id": ORGANIZATION_ID,
  name: "VandLabs",
  legalName: "VandLabs Studio",
  url: site.url,
  logo: { "@type": "ImageObject", url: `${site.url}/brand/mark-512.png` },
  image: `${site.url}/opengraph-image`,
  email: site.email,
  description: site.description,
  contactPoint: [{ "@type": "ContactPoint", contactType: "sales", email: site.email, availableLanguage: "English" }],
  address: { "@type": "PostalAddress", addressRegion: "WY", addressCountry: "US" },
  knowsAbout: [
    "Visual branding",
    "Website design and development",
    "AI engineering and automation",
    "Data intelligence",
  ],
  department: [
    { "@type": "Organization", name: "VandLabs Studio" },
    { "@type": "Organization", name: "VandLabs Intelligence" },
  ],
};

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: "VandLabs",
  url: site.url,
  description: site.description,
  inLanguage: "en",
  publisher: { "@id": ORGANIZATION_ID },
};

/** Breadcrumb trail for a page. The first item should be the home page. */
export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${site.url}${item.path}`,
    })),
  };
}
