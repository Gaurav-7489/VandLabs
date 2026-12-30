import type { ComponentType } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, methodology, services, site } from "@/lib/content";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Contact } from "@/components/home/Contact";
import { Guide, type Stop } from "@/components/home/Guide";
import { ServiceParticleField, type FieldStyleName } from "@/components/services/ServiceParticleField";
import { Familiar } from "@/components/services/parts/Familiar";
import { Folder } from "@/components/services/parts/Folder";
import { Next } from "@/components/services/parts/Next";
import { Parts } from "@/components/services/parts/Parts";
import { Proof } from "@/components/services/parts/Proof";
import { Questions } from "@/components/services/parts/Questions";
import { Opening, Try } from "@/components/services/Scenes";
import { Signals } from "@/components/services/ai/Signals";
import { Talks } from "@/components/services/software/Talks";
import { Measured } from "@/components/services/web/Measured";

/** What makes each page its own, besides the scene it opens with and the part to try: what follows on that part, and the particles behind it. */
const PAGES: Record<string, { After?: ComponentType; field?: FieldStyleName; tryName: string }> = {
  "visual-branding": { field: "twist", tryName: "the table with your name" },
  "web-design-development": { After: Measured, field: "lines", tryName: "the part to try" },
  "ai-automation": { After: Signals, tryName: "your turn" },
  "data-intelligence": { field: "focus", tryName: "the questions" },
  "custom-software": { After: Talks, field: "trails", tryName: "the part to try" },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

// Search descriptions name the actual deliverables rather than repeating general sales copy.
const SERVICE_SEO: Record<string, { title: string; description: string }> = {
  "visual-branding": { title: "Brand Identity & Visual Design Services", description: "Brand strategy, logos, visual identity systems, typography, art direction and brand guidelines for growing businesses." },
  "web-design-development": { title: "Website Design & Development Services", description: "Custom website design, UI/UX and web development for businesses that need a fast, accessible and maintainable digital presence." },
  "custom-software": { title: "Custom Software & App Development", description: "Custom software development, web and mobile apps, customer portals, internal tools and integrations built around your business workflows." },
  "ai-automation": { title: "AI Automation & AI Agent Development", description: "Build AI assistants, agents and workflow automation that connect your CRM, documents and business systems with human oversight." },
  "data-intelligence": { title: "Data & Business Intelligence Services", description: "Connect your business data with data engineering, BI dashboards, analytics and automated reporting for clearer operational decisions." },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  const search = SERVICE_SEO[s.slug];
  return pageMetadata({ title: search?.title ?? s.title, description: search?.description ?? s.proposition, path: `/services/${s.slug}`, ownImage: true });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const { After, field, tryName } = PAGES[s.slug];
  const stops: Stop[] = [
    { at: "#familiar", name: "what sounds familiar" },
    { at: "#try", name: tryName },
    { at: "#capabilities", name: "what it covers" },
    { at: "#way", name: "how it runs" },
    { at: "[aria-labelledby=projects]", name: "where to see it" },
    { at: "#questions", name: "questions" },
    { at: "[aria-labelledby=cta-title]", name: "contact" },
  ];

  return (
    <>
      <ServiceParticleField variant={field} />
      <Opening of={s.slug}>
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem]">
          <Breadcrumbs items={[{ label: "Services", href: "/services" }, { label: s.title, href: `/services/${s.slug}` }]} />
        </div>
        <div className="container-x pb-[clamp(1.5rem,6svh,4rem)]">
          <h1 id="page-title" className="t-display hero-in max-w-[11ch]">{s.title}</h1>
          <p className="t-lead hero-in mt-5 max-w-[32ch]" style={{ ["--i" as string]: 1 }}>{s.proposition}</p>
          <div className="btn-row hero-in mt-7" style={{ ["--i" as string]: 2 }}>
            <Link href={`/contact?service=${s.slug}`} className="btn btn-primary">Start a project</Link>
          </div>
        </div>
      </Opening>
      <Familiar s={s} />
      <Try of={s.slug} />
      {After ? <After /> : null}
      <Parts s={s} />
      <Folder s={s} stages={methodology.map((m) => m.title)} />
      <Proof s={s} />
      <Questions s={s} />
      <Next related={s.related} from={s.slug} />
      <Guide stops={stops} />
      <Contact about={`service=${s.slug}`} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.intro,
          serviceType: s.title,
          provider: { "@id": `${site.url}/#organization` },
          areaServed: "Worldwide",
          url: `${site.url}/services/${s.slug}`,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </>
  );
}
