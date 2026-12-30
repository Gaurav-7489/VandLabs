import type { MetadataRoute } from "next";
import { discovery, products, services, site, works } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const small = ["/privacy", "/cookies", "/terms", "/accessibility"];
  const staticRoutes = ["", "/studio", "/intelligence", "/services", "/works", "/products", "/about", "/contact", ...small];
  return [
    ...staticRoutes.map((p) => ({
      url: `${site.url}${p}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : small.includes(p) ? 0.3 : 0.8,
    })),
    ...[...services, discovery].map((s) => ({ url: `${site.url}/services/${s.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${site.url}/products/${p.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...works
      .filter((w) => w.published)
      .map((w) => ({ url: `${site.url}/works/${w.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.7 })),
  ];
}
