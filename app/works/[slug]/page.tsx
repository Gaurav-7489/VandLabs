import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getService, getWork, site, works } from "@/lib/content";
import { JsonLd, ORGANIZATION_ID, breadcrumbLd, pageMetadata } from "@/lib/seo";
import { FinalCta } from "@/components/sections/FinalCta";

export const dynamicParams = false;

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getWork(slug);
  if (!w) return {};
  const meta = pageMetadata({ title: w.title, description: w.summary, path: `/works/${w.slug}`, image: w.cover?.src });
  return w.published ? meta : { ...meta, robots: { index: false, follow: true } };
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getWork(slug);
  if (!w) notFound();
  const published = works.filter((x) => x.published);
  const next = published[(published.indexOf(w) + 1) % published.length] ?? published[0];
  const caps = w.serviceSlugs.map(getService).filter((s) => !!s);

  return (
    <>
      <section data-tone="work" className="page-hero relative border-b border-line pb-16 pt-40 md:pt-52">
        <div className="container-x">
          <Link href="/works" className="label mb-10 inline-flex items-center gap-2 transition-colors hover:text-fg">
            <ArrowLeft className="size-3.5" aria-hidden /> All work
          </Link>
          <p className="label hero-rise mb-6">{w.industry}</p>
          <h1 className="display hero-rise text-[clamp(3rem,9vw,9rem)]" style={{ ["--d" as string]: "80ms" }}>
            {w.title}
          </h1>
          <dl className="hero-rise mt-14 grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4" style={{ ["--d" as string]: "180ms" }}>
            <div>
              <dt className="label">Client</dt>
              <dd className="mt-2 text-[15px]">{w.client}</dd>
            </div>
            <div>
              <dt className="label">Industry</dt>
              <dd className="mt-2 text-[15px]">{w.industry}</dd>
            </div>
            <div>
              <dt className="label">Services</dt>
              <dd className="mt-2 text-[15px]">{w.services.join(", ")}</dd>
            </div>
            <div>
              <dt className="label">{w.year ? "Year" : "Status"}</dt>
              <dd className="mt-2 text-[15px]">{w.year ?? "Case study in preparation"}</dd>
            </div>
          </dl>
        </div>
      </section>

      {w.cover && (
        <div className="container-x pt-12">
          <Image src={w.cover.src} alt={w.cover.alt} width={w.cover.width} height={w.cover.height} priority sizes="(min-width: 1440px) 1330px, 100vw" className="h-auto w-full border border-line" />
        </div>
      )}

      <section aria-labelledby="overview" className="container-x grid gap-12 py-20 md:grid-cols-12 md:py-28">
        <h2 id="overview" className="label md:col-span-3">
          Overview
        </h2>
        <p className="max-w-[40ch] text-[clamp(1.3rem,2.2vw,2rem)] font-medium leading-[1.3] tracking-tight md:col-span-9" data-reveal>
          {w.summary}
        </p>
      </section>

      {!w.published ? (
        <section className="container-x border-t border-line py-20">
          <div className="grid-bg flex flex-col items-start gap-6 border border-line p-10 md:p-14">
            <span className="label flex items-center gap-2 text-cyan">
              <span className="size-1.5 bg-cyan" aria-hidden /> Case study in preparation
            </span>
            <p className="max-w-xl text-[17px] leading-relaxed text-mute">
              We publish case studies only once the details have been approved. If you would like to hear about this
              engagement in the meantime, get in touch.
            </p>
            <Link href="/contact" className="btn btn-ghost">
              Ask about this project <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section aria-labelledby="challenge" className="container-x grid gap-12 border-t border-line py-20 md:grid-cols-12 md:py-28">
            <h2 id="challenge" className="label md:col-span-3">
              The challenge
            </h2>
            <div className="space-y-6 md:col-span-6">
              {w.challenge.map((p) => (
                <p key={p} className="text-[17px] leading-relaxed text-mute" data-reveal>
                  {p}
                </p>
              ))}
            </div>
          </section>
          {w.gallery[0] && (
            <div className="container-x">
              <Image loading="eager" src={w.gallery[0].src} alt={w.gallery[0].alt} width={w.gallery[0].width} height={w.gallery[0].height} sizes="(min-width: 1440px) 1330px, 100vw" className="h-auto w-full border border-line" />
            </div>
          )}
          <section aria-labelledby="solution" className="container-x grid gap-12 py-20 md:grid-cols-12 md:py-28">
            <h2 id="solution" className="label md:col-span-3">
              The solution
            </h2>
            <div className="space-y-6 md:col-span-6">
              {w.solution.map((p) => (
                <p key={p} className="text-[17px] leading-relaxed text-mute" data-reveal>
                  {p}
                </p>
              ))}
            </div>
            <dl className="space-y-8 md:col-span-3">
              <div>
                <dt className="label mb-3">Technologies</dt>
                <dd>
                  <ul className="space-y-2 text-[15px]">
                    {w.technologies.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              {caps.length > 0 && (
                <div>
                  <dt className="label mb-3">Capabilities</dt>
                  <dd>
                    <ul className="space-y-2 text-[15px]">
                      {caps.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/services/${c.slug}`} className="link-underline">
                            {c.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              {w.outcomes.length > 0 && (
                <div>
                  <dt className="label mb-3">Outcomes</dt>
                  <dd>
                    <ul className="space-y-2 text-[15px]">
                      {w.outcomes.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </section>
          {w.gallery.length > 1 && (
            <section aria-label={`${w.title} gallery`} className="container-x grid gap-4 pb-20 sm:grid-cols-2 md:pb-28">
              {w.gallery.slice(1).map((g, i) => (
                <Image
                  loading="eager"
                  key={g.src}
                  src={g.src}
                  alt={g.alt}
                  width={g.width}
                  height={g.height}
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className={`h-full w-full border border-line object-cover ${i % 3 === 0 ? "sm:col-span-2" : "aspect-[5/4]"}`}
                />
              ))}
            </section>
          )}
        </>
      )}

      {next && next.slug !== w.slug && (
        <section className="container-x border-t border-line py-14">
          <Link href={`/works/${next.slug}`} className="group flex items-center justify-between gap-6">
            <span>
              <span className="label block">Next project</span>
              <span className="mt-3 block text-[clamp(1.8rem,4vw,3.5rem)] font-medium tracking-tight transition-colors group-hover:text-cyan">{next.title}</span>
            </span>
            <ArrowUpRight className="size-7 shrink-0 text-mute group-hover:text-fg" aria-hidden />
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
            creator: { "@id": ORGANIZATION_ID },
            about: w.industry,
            dateCreated: w.year,
          }}
        />
      )}
      {w.published && (
        <JsonLd
          data={breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Work", path: "/works" },
            { name: w.title, path: `/works/${w.slug}` },
          ])}
        />
      )}
    </>
  );
}
