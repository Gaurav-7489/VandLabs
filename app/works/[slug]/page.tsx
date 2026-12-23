import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, getWork, site, testimonials, works } from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PaperWaves } from "@/components/works/PaperWaves";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { SharedCover } from "@/components/motion/PageTransition";
import { Contact as FinalCta } from "@/components/home/Contact";

export const dynamicParams = false;

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getWork(slug);
  if (!w) return {};
  return pageMetadata({ title: w.title, description: w.summary.slice(0, 180), path: `/works/${w.slug}`, noindex: !w.published, ownImage: true });
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getWork(slug);
  if (!w) notFound();
  const published = works.filter((x) => x.published);
  const next = published[(published.indexOf(w) + 1) % published.length] ?? published[0];
  const caps = w.serviceSlugs.map(getService).filter((s) => !!s);

  const quote = testimonials.find((t) => t.company === w.client);
  const facts: [string, string][] = [
    ["Client", w.client],
    ["Industry", w.industry],
    ["Services", w.services.join(", ")],
    ["Year", w.year ?? "In progress"],
  ];

  return (
    <>
      <PaperWaves>
        <section data-hero data-theme="paper" className="relative pb-12 pt-24 md:pt-28">
          <div className="container-x">
            <Breadcrumbs
              items={[
                { label: "Work", href: "/works" },
                { label: w.title, href: `/works/${w.slug}` },
              ]}
            />
            <p className="t-eyebrow mt-10 hero-in md:mt-14">{w.industry}</p>
            <h1 className="t-hero mt-5 hero-in" style={{ ["--i" as string]: 1 }}>
              {w.title}
            </h1>
            <dl className="mt-12 grid gap-6 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4 hero-in" style={{ ["--i" as string]: 2 }}>
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[17px] font-semibold tracking-[-0.015em]">{k}</dt>
                  <dd className="mt-2 text-[16px]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {w.cover && (
          <div data-theme="paper" className="overflow-hidden">
            <SharedCover slug={w.slug}>
            <Image
              src={w.cover.src}
              alt={w.cover.alt}
              width={w.cover.width}
              height={w.cover.height}
              priority
              sizes="100vw"
              className="h-auto w-full"
            />
            </SharedCover>
          </div>
        )}

        <section data-theme="paper" aria-labelledby="overview" className="py-20 md:py-28">
          <div className="container-x grid gap-10 lg:grid-cols-12">
            <h2 id="overview" className="t-card lg:col-span-3">
              Overview
            </h2>
            <div className="lg:col-span-9">
              <p className="t-h2 max-w-[30ch]">{w.summary}</p>
              {w.brief ? (
                <dl className="mt-12 grid gap-x-8 md:grid-cols-3">
                  {(
                    [
                      ["Problem", w.brief.problem],
                      ["What we did", w.brief.delivered],
                      ["Approach", w.brief.approach],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k} className="border-t border-line py-5">
                      <dt className="text-[17px] font-semibold tracking-[-0.015em]">{k}</dt>
                      <dd className="mt-2 text-[16px] leading-[1.55]">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
        </section>
      </PaperWaves>

      <section data-theme="night" aria-labelledby="challenge" className="py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <h2 id="challenge" className="t-card lg:col-span-3">
            The challenge
          </h2>
          <div className="space-y-6 lg:col-span-6">
            {w.challenge.map((p) => (
              <p key={p} className="t-lead text-mute" data-reveal>
                {p}
              </p>
            ))}
          </div>
        </div>
        {w.gallery[0] && (
          <div className="container-x mt-16">
            <Image loading="eager" src={w.gallery[0].src} alt={w.gallery[0].alt} width={w.gallery[0].width} height={w.gallery[0].height} sizes="(min-width: 1600px) 1440px, 100vw" className="h-auto w-full" />
          </div>
        )}
      </section>

      <section data-theme="night" aria-labelledby="solution" className="pb-20 md:pb-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <h2 id="solution" className="t-card lg:col-span-3">
            The solution
          </h2>
          <div className="space-y-6 lg:col-span-6">
            {w.solution.map((p) => (
              <p key={p} className="t-lead text-mute" data-reveal>
                {p}
              </p>
            ))}
          </div>
          <dl className="space-y-8 lg:col-span-3">
            <div>
              <dt className="mb-3 text-[17px] font-semibold tracking-[-0.015em]">Technologies</dt>
              <dd>
                <ul className="space-y-2 text-[16px]">
                  {w.technologies.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </dd>
            </div>
            {caps.length > 0 && (
              <div>
                <dt className="mb-3 text-[17px] font-semibold tracking-[-0.015em]">Services</dt>
                <dd>
                  <ul className="space-y-1 text-[16px]">
                    {caps.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/services/${c.slug}`} className="text-link">
                          {c.title} <span className="arrow" aria-hidden>↗</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
            <div>
              <dt className="mb-3 text-[17px] font-semibold tracking-[-0.015em]">Outcome</dt>
              <dd className="text-[16px] text-mute">
                {w.outcomes.length ? (
                  <ul className="space-y-2 text-fg">
                    {w.outcomes.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                ) : (
                  "Measured results will be added once they are confirmed with the client."
                )}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {w.gallery.length > 1 && (
        <section data-theme="night" aria-label={`${w.title} gallery`} className="container-x grid gap-4 pb-20 sm:grid-cols-2 md:pb-28">
          {w.gallery.slice(1).map((g, i) => (
            <Image loading="eager"
              key={g.src}
              src={g.src}
              alt={g.alt}
              width={g.width}
              height={g.height}
              sizes={i % 3 === 0 ? "(min-width: 1600px) 1440px, 100vw" : "(min-width: 640px) 50vw, 100vw"}
              className={`h-full w-full object-cover ${i % 3 === 0 ? "sm:col-span-2" : "aspect-[5/4]"}`}
            />
          ))}
        </section>
      )}

      {quote ? (
        <PaperWaves>
          <section data-theme="paper" aria-label="Client testimonial" className="py-20 md:py-28">
            <figure className="container-x grid gap-8 lg:grid-cols-12">
              <blockquote className="hang text-[clamp(1.75rem,1.1rem+2.4vw,3.75rem)] font-[500] leading-[1.14] tracking-[-0.04em] lg:col-span-10 lg:col-start-2">
                <span className="text-accent">“</span>
                {quote.quote}
                <span className="text-accent">”</span>
              </blockquote>
              <figcaption className="text-[17px] lg:col-span-10 lg:col-start-2">
                <span className="font-semibold">{quote.name}</span>
                <span className="text-mute">
                  , {quote.role}, {quote.company}
                </span>
              </figcaption>
            </figure>
          </section>
        </PaperWaves>
      ) : null}

      {next && next.slug !== w.slug && (
        <section data-theme="night" aria-label="Next project" className="py-16 md:py-20">
          <Link href={`/works/${next.slug}`} className="container-x group grid items-center gap-8 md:grid-cols-12">
            <span className="md:col-span-7">
              <span className="block text-[17px] text-mute">Next project</span>
              <span className="t-display mt-4 block"><span className="link-underline">{next.title}</span></span>
              <span className="mt-3 block text-[16px] text-mute">{next.industry}</span>
            </span>
            {next.cover ? (
              <span className="block md:col-span-5">
                <SharedCover slug={next.slug}>
                  <span className="relative block aspect-[16/10] overflow-hidden">
                    <Image loading="eager" src={next.cover.src} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" style={{ objectPosition: next.focus }} className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]" />
                  </span>
                </SharedCover>
              </span>
            ) : null}
          </Link>
        </section>
      )}
      <FinalCta />
      {w.published && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: w.title,
            description: w.summary,
            url: `${site.url}/works/${w.slug}`,
            image: w.cover ? `${site.url}${w.cover.src}` : undefined,
            creator: { "@type": "Organization", name: "VandLabs", url: site.url },
            about: w.industry,
            dateCreated: w.year,
          }}
        />
      )}
    </>
  );
}
