import { services } from "@/lib/content";

export type Made = { name: string; body: string; href: string };

/** What each letter of "Studio" stands for: a service, in the words of its own page. */
export const made: Made[] = ([["visual-branding", "identity-systems"], ["visual-branding", "brand-strategy"], ["web-design-development", "development"], ["web-design-development", "ux-design"], ["custom-software", "mobile-apps"], ["custom-software", "internal-tools"]] as const).map(([slug, id]) => {
  const c = services.find((s) => s.slug === slug)!.capabilities.find((x) => x.id === id)!;
  return { name: c.title, body: c.body, href: `/services/${slug}#${id}` };
});
