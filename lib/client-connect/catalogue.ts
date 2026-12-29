import { products, services, works, type ProductCapability } from "../content.ts";
import { SERVICE_BY_SLUG } from "../contact-options.ts";
import type { Catalogue } from "./types.ts";

/**
 * What an enquiry can be about, taken from lib/content.ts so that the form never offers something the site doesn't.
 * Used by the server only: the page hands the result to the browser.
 */
export const catalogue: Catalogue = {
  topics: [
    ...services.map((s) => ({ id: s.slug, title: s.title, short: s.short, kind: "service" as const, division: s.division, wants: s.capabilities.map((c) => c.title) })),
    // what a product is only planned to do is not offered
    ...products.map((p) => ({ id: p.slug, title: SERVICE_BY_SLUG[p.slug], short: SERVICE_BY_SLUG[p.slug], kind: "product" as const, wants: ("capabilities" in p ? (p.capabilities as ProductCapability[]) : []).filter((c) => !/^planned/i.test(c.body)).map((c) => c.title) })),
    { id: "partnership", title: "Partnership or collaboration", short: "Partnership", kind: "other", wants: [] },
    { id: "consultation", title: "A consultation first", short: "Consultation", kind: "other", wants: [] },
    { id: "unsure", title: "Not sure yet", short: "Not sure yet", kind: "other", wants: [] },
  ],
  works: works.filter((w) => w.published).map(({ slug, title }) => ({ slug, title })),
};
