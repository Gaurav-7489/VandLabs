import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { divisions, getService, methodology, services, site, works } from "@/lib/content";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Item, SplitHeading, Stagger } from "@/components/motion";
import { SignalMap } from "@/components/services/SignalMap";
import { SystemsMap } from "@/components/services/SystemsMap";
import { DEMOS } from "@/components/services/ServiceDemo";
import { SERVICE_SHAPE } from "@/components/services/shapes";
import { MorphField } from "@/components/visual/MorphField";
import { ServiceParticleField } from "@/components/services/ServiceParticleField";
import type { FieldStyleName } from "@/components/services/ServiceParticleField";

/* The AI Engineering and Automation page shows a live signal map instead of a still image. */
const SIGNAL_MAP = "ai-automation";
/* The Custom Software page shows a live systems map instead of a still image. */
const SYSTEMS_MAP = "custom-software";

/* Service pages with a particle background, each in its own style (see ServiceParticleField).
   The AI page keeps the original field exactly; pages not listed here have none. */
const FIELD: Record<string, FieldStyleName | "original"> = {
  "ai-automation": "original",
  "visual-branding": "twist",
  "web-design-development": "lines",
  "custom-software": "trails",
  "data-intelligence": "focus",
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

function SectionHead({ id, title }: { id: string; title: string }) {
  return (
    <div className="lg:col-span-4">
      <h2 id={id} className="t-h2 max-w-[16ch]" data-reveal>
        {title}
      </h2>
    </div>
  );
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const chapter = s.division === "studio" ? "studio" : s.slug === "data-intelligence" ? "data" : "intelligence";
  const projects = works.filter((w) => w.published && w.serviceSlugs.includes(s.slug));
  const related = s.related.map((r) => getService(r)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <>
      {FIELD[s.slug] === "original" ? <ServiceParticleField /> : FIELD[s.slug] ? <ServiceParticleField variant={FIELD[s.slug] as FieldStyleName} /> : null}
      <PageHero
        theme={chapter}
        label={divisions[s.division].name}
        title={s.title}
        intro={s.intro}
        crumbs={[
          { label: "Services", href: "/services" },
          { label: s.title, href: `/services/${s.slug}` },
        ]}
        aside={
          <div className="relative aspect-[4/3] overflow-hidden bg-ink-2 lg:-mr-[4vw] lg:aspect-[4/5]">
            {s.slug === SYSTEMS_MAP ? (
              <SystemsMap />
            ) : s.slug === SIGNAL_MAP ? (
              <SignalMap />
            ) : (
              <Image src={s.image.src} alt={s.image.alt} fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            )}
          </div>
        }
      >
        <p className="mt-6 max-w-[44ch] text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] font-medium leading-snug tracking-[-0.02em] text-fg">{s.proposition}</p>
        <div className="btn-row mt-9">
          <Link href={`/contact?service=${s.slug}`} className="btn btn-primary">
            Start a project
          </Link>
          <a href="#capabilities" className="btn btn-ghost btn-down">
            What is included
          </a>
        </div>
      </PageHero>

      <section data-theme={chapter} aria-labelledby="problem" className="py-16 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionHead id="problem" title="Why businesses come to us for this." />
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="t-lead">{s.problem}</p>
            <ul className="mt-8 border-t border-line">
              {s.problems.map((p) => (
                <li key={p} className="grid grid-cols-[1.5rem_1fr] border-b border-line py-4 text-[17px]">
                  <span className="mt-2.5 size-1.5 bg-accent" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-theme={chapter} aria-labelledby="audience" className="py-16 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionHead id="audience" title="Typical clients for this work." />
          <Stagger as="ul" gap={0.08} className="columns sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
            {s.audience.map((a) => (
              <Item as="li" key={a} className="text-[18px] font-medium leading-snug tracking-[-0.015em]">
                {a}
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="capabilities" data-theme={chapter} aria-labelledby="caps" className="scroll-mt-20 py-16 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionHead id="caps" title="What the service covers." />
          <Stagger as="div" gap={0.08} className="columns sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {s.capabilities.map((c) => (
              <Item as="article" key={c.id} id={c.id} className="scroll-mt-28 target:text-accent">
                <h3 className="text-[22px] font-[560] leading-tight tracking-[-0.03em]">{c.title}</h3>
                <p className="mt-2 text-[16px] leading-[1.55] text-mute">{c.body}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      {/* the service at work: how it behaves, and a worked example of what it produces */}
      <section data-theme={chapter} aria-labelledby="in-practice" className="py-16 md:py-28">
        <div className="container-x grid items-center gap-x-6 gap-y-10 lg:grid-cols-12">
          <h2 id="in-practice" className="t-section lg:col-span-12" data-reveal>In practice.</h2>
          <MorphField {...SERVICE_SHAPE[s.slug]} className="h-[62vw] max-h-[520px] text-fg lg:col-span-6 lg:h-[34vw]" />
          <figure className="min-w-0 overflow-hidden lg:col-span-5 lg:col-start-8">
            {DEMOS[s.slug].node}
            <figcaption className="demo-label mt-5">Illustrative. {DEMOS[s.slug].caption}</figcaption>
          </figure>
        </div>
      </section>

      <section data-theme={chapter} aria-labelledby="deliverables" className="py-16 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionHead id="deliverables" title="What you receive." />
          <Stagger as="ul" gap={0.06} className="grid gap-x-[clamp(1.5rem,3vw,3.5rem)] sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {s.deliverables.map((d) => (
              <Item as="li" key={d} className="border-t border-line py-4 text-[18px]">
                {d}
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <section data-theme={chapter} aria-labelledby="process" className="py-16 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionHead id="process" title="How the work runs." />
          <ol className="lg:col-span-7 lg:col-start-6">
            {methodology.map((m, n) => (
              <li key={m.title} className="grid gap-x-6 gap-y-2 border-t border-line py-7 sm:grid-cols-[minmax(9rem,2fr)_5fr]">
                <span className="t-card block">{m.title}</span>
                <span className="block text-[17px] leading-[1.5] text-mute">{s.approach[n] ?? m.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {projects.length > 0 ? (
        <section data-theme="paper" data-open aria-labelledby="projects" className="py-16 md:py-28">
          <div className="container-x">
            <SplitHeading as="h2" id="projects" className="t-section" text="Where we have done this." />
            <Stagger as="div" gap={0.12} className="mt-10 grid gap-8 md:grid-cols-2">
              {projects.map((w) => (
                <Link key={w.slug} href={`/works/${w.slug}`} className="group block">
                  {w.cover ? (
                    <span className="relative block aspect-[16/10] overflow-hidden bg-ink-3">
                      <Image loading="eager"
                        src={w.cover.src}
                        alt={w.cover.alt}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        style={{ objectPosition: w.focus }}
                        className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]"
                      />
                    </span>
                  ) : null}
                  <span className="mt-4 flex items-baseline justify-between gap-4">
                    <span className="t-h2 link-underline">{w.client}</span>
                    <span className="text-[15px] text-mute">{w.industry}</span>
                  </span>
                </Link>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <section data-theme={chapter} aria-labelledby="tech" className="py-16 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionHead id="tech" title="Tools we use for this." />
          <Stagger as="ul" gap={0.04} className="flex flex-wrap content-start gap-x-8 gap-y-3 lg:col-span-7 lg:col-start-6">
            {s.technologies.map((t) => (
              <Item as="li" key={t} className="text-[clamp(1.25rem,1rem+0.8vw,1.75rem)] font-[560] tracking-[-0.035em]">
                {t}
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <section data-theme={chapter} aria-labelledby="faq" className="py-16 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionHead id="faq" title="Frequently asked." />
          <div className="rows lg:col-span-7 lg:col-start-6">
            {s.faqs.map((f) => (
              <details key={f.q} className="faq group">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[20px] font-medium tracking-[-0.02em]">
                  {f.q}
                  <span className="text-[22px] transition-transform duration-300 group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="max-w-[62ch] pb-6 text-[16px] leading-[1.6] text-mute">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section data-theme={chapter} aria-labelledby="related" className="py-16 md:py-28">
        <div className="container-x">
          <h2 id="related" className="t-h2">
            Related services
          </h2>
          <Stagger as="ul" gap={0.1} className="columns mt-10 md:grid-cols-2">
            {related.map((r) => (
              <Item as="li" key={r.slug}>
                <Link href={`/services/${r.slug}`} className="group block">
                  <span className="t-card link-underline">{r.title}</span>
                  <span className="mt-3 block text-[17px] text-mute">{r.proposition}</span>
                  <span className="text-link mt-3">
                    Explore <span className="arrow" aria-hidden>↗</span>
                  </span>
                </Link>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <FinalCta />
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
