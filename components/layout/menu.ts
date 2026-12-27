import { divisions, expertiseMenu, nav, site, type Division } from "@/lib/content";

export type Group = { division: Division; name: string; line: string; href: string; items: { label: string; href: string }[] };
export type Links = { label: string; href: string }[];

/** What the navigation shows. The layout hands it over, so that the bar brings only these words along and not all of lib/content.ts. */
export const menu: { links: Links; groups: Group[]; email: string } = {
  links: nav.filter((n) => n.href !== "/services"),
  groups: expertiseMenu.map((g) => ({ ...g, name: divisions[g.division].name, line: divisions[g.division].line })),
  email: site.email,
};
