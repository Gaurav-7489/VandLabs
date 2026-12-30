import type { Metadata } from "next";
import { site } from "./content";

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
  ownImage = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  /** The route has its own opengraph-image file; otherwise the site-wide card is used. */
  ownImage?: boolean;
}): Metadata {
  const url = `${site.url}${path}`;
  const full = `${title} — VandLabs`;
  const images = [
    ownImage
      ? { url: `${path}/opengraph-image`, width: 1200, height: 630, alt: full }
      : { url: "/opengraph-image", width: 1200, height: 630, alt: "VandLabs — Building systems that think." },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: full, description, url, siteName: "VandLabs", type: "website", locale: "en_US", images },
    twitter: { card: "summary_large_image", title: full, description, images },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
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
  "@id": `${site.url}/#organization`,
  name: "VandLabs",
  legalName: "VandLabs Studio",
  url: site.url,
  logo: `${site.url}/brand/mark-512.png`,
  email: site.email,
  description: site.description,
  ...(site.socials.length ? { sameAs: site.socials.map((profile) => profile.href) } : {}),
  address: { "@type": "PostalAddress", addressLocality: "Newark", addressRegion: "DE", addressCountry: "US" },
  department: [
    { "@type": "Organization", "@id": `${site.url}/studio#organization`, name: "VandLabs Studio", url: `${site.url}/studio` },
    { "@type": "Organization", "@id": `${site.url}/intelligence#organization`, name: "VandLabs Intelligence", url: `${site.url}/intelligence` },
  ],
};

/** The site itself: gives search engines the name to show above its pages. */
export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  name: "VandLabs",
  url: site.url,
  inLanguage: "en-US",
  description: site.description,
  publisher: { "@id": `${site.url}/#organization` },
};
