import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, services, site } from "@/lib/content";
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
import { ReadScene } from "@/components/services/ai/ReadScene";
import { Signals } from "@/components/services/ai/Signals";
import { YourTurn } from "@/components/services/ai/YourTurn";
import { BrandScene } from "@/components/services/brand/BrandScene";
import { YourName } from "@/components/services/brand/YourName";
import { Ask } from "@/components/services/data/Ask";
import { CountScene } from "@/components/services/data/CountScene";
import { MoveOne } from "@/components/services/software/Tool";
import { OrderScene } from "@/components/services/software/OrderScene";
import { Talks } from "@/components/services/software/Talks";
import { Measured } from "@/components/services/web/Measured";
import { PageScene } from "@/components/services/web/PageScene";
import { Workbench } from "@/components/services/web/Workbench";

/** What makes each page its own: the scene it opens with, the part to try, and the particles behind it. */
const PAGES: Record<string, { Opening: ComponentType<{ children: ReactNode }>; Try: ComponentType; field?: FieldStyleName; tryName: string }> = {
  "visual-branding": { Opening: BrandScene, Try: YourName, field: "twist", tryName: "the table with your name" },
  "web-design-development": { Opening: PageScene, Try: () => <><Workbench /><Measured /></>, field: "lines", tryName: "the part to try" },
  "ai-automation": { Opening: ReadScene, Try: () => <><YourTurn /><Signals /></>, tryName: "your turn" },
  "data-intelligence": { Opening: CountScene, Try: Ask, field: "focus", tryName: "the questions" },
  "custom-software": { Opening: OrderScene, Try: () => <><MoveOne /><Talks /></>, field: "trails", tryName: "the part to try" },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return pageMetadata({ title: s.title, description: `${s.proposition} ${s.problem}`, path: `/services/${s.slug}`, ownImage: true });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const { Opening, Try, field, tryName } = PAGES[s.slug] ?? PAGES["web-design-development"];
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
      <Opening>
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
      <Try />
      <Parts s={s} />
      <Folder s={s} />
      <Proof s={s} />
      <Questions s={s} />
      <Next related={s.related} from={s.slug} />
      <Guide stops={stops} />
      <Contact />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.intro,
          serviceType: s.title,
          provider: { "@type": "Organization", name: "VandLabs", url: site.url },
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
