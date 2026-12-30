import Link from "next/link";
import { discovery as s, site } from "@/lib/content";
import { JsonLd, organizationLd, pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Contact } from "@/components/home/Contact";
import { Guide } from "@/components/home/Guide";
import { ServiceParticleField } from "@/components/services/ServiceParticleField";
import { Pillars } from "@/components/services/discovery/Pillars";
import { Familiar } from "@/components/services/parts/Familiar";
import { Next } from "@/components/services/parts/Next";
import { Questions } from "@/components/services/parts/Questions";
import { MorphField } from "@/components/visual/MorphField";

const path = `/services/${s.slug}`;

export const metadata = pageMetadata({
  title: "Search and Discovery: SEO, GEO and AEO",
  description: "Be found in Google, in AI answers from ChatGPT, Gemini and Claude, on maps and on social media. SEO, GEO, LLMO, AEO, social search and CRO from one team.",
  path,
  ownImage: true,
});

export default function SearchDiscoveryPage() {
  return (
    <>
      <ServiceParticleField variant="focus" />
      <section aria-labelledby="page-title" className="relative flex min-h-[88svh] flex-col justify-between">
        <MorphField shape="signal" label="A clear signal found among scattered points" className="!absolute inset-y-0 right-0 hidden w-[56%] lg:block" />
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem]">
          <Breadcrumbs items={[{ label: "Services", href: "/services" }, { label: s.title, href: path }]} />
        </div>
        <div className="container-x relative pb-[clamp(1.5rem,6svh,4rem)] pt-16">
          <h1 id="page-title" className="t-display hero-in max-w-[11ch]">{s.title}</h1>
          <p className="t-lead hero-in mt-5 max-w-[34ch]" style={{ ["--i" as string]: 1 }}>{s.proposition}</p>
          <div className="btn-row hero-in mt-7" style={{ ["--i" as string]: 2 }}>
            <Link href={`/contact?service=${s.slug}`} className="btn btn-primary">Start a project</Link>
          </div>
        </div>
      </section>
      <Pillars />
      <Familiar s={s} />
      <Questions s={s} />
      <Next related={s.related} from={s.slug} />
      <Guide stops={[{ at: "#pillars", name: "the five parts" }, { at: "#familiar", name: "what sounds familiar" }, { at: "#questions", name: "questions" }, { at: "[aria-labelledby=cta-title]", name: "contact" }]} />
      <Contact about={`service=${s.slug}`} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.intro,
          serviceType: s.capabilities.map((c) => c.title),
          provider: { "@id": organizationLd["@id"] },
          areaServed: "Worldwide",
          url: `${site.url}${path}`,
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
