import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getService, services, site, works } from "@/lib/content";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ServiceVisual } from "@/components/sections/ServiceVisual";
import { FinalCta } from "@/components/sections/FinalCta";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return pageMetadata({ title: s.title, description: `${s.short} ${s.problem}`, path: `/services/${s.slug}` });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const i = services.indexOf(s);
  const next = services[(i + 1) % services.length];
  const sceneFor: Record<string, string> = {
    "visual-branding": "rings studio x=3.6",
    "web-design-development": "core studio x=3.6",
    "ai-automation": "road intel alpha=0.9",
    "data-intelligence": "terrain intel alpha=0.9",
  };
  const theme = s.division === "studio" ? "theme-studio" : "theme-intel";
  const related = works.filter((w) => w.published && w.serviceSlugs.includes(s.slug));

  return (
    <div className={theme}>
      <PageHero
        scene={sceneFor[s.slug]}
        label={`${s.index} — ${s.division === "studio" ? "VandLabs Studio" : "VandLabs Automotive Intelligence"}`}
        title={s.title}
        intro={s.intro}
        aside={<ServiceVisual index={i} label={`${s.environment.label}`} />}
        
      >
        <Link href="/services" className="label mt-12 inline-flex items-center gap-2 transition-colors hover:text-fg">
          <ArrowLeft className="size-3.5" aria-hidden /> All services
        </Link>
      </PageHero>

      <section aria-labelledby="problem" className="container-x grid gap-12 border-b border-line py-20 md:grid-cols-12 md:py-28">
        <p className="label md:col-span-3">The problem</p>
        <div className="md:col-span-9">
          <h2 id="problem" className="max-w-[28ch] text-[clamp(1.6rem,3vw,2.75rem)] font-medium leading-[1.15] tracking-tight" data-reveal>
            {s.problem}
          </h2>
          <p className="mt-10 max-w-xl border-l border-cyan/60 pl-5 text-[15px] leading-relaxed text-mute" data-reveal>
            <span className="label mb-2 block text-cyan">The environment — {s.environment.label}</span>
            {s.environment.meaning}
          </p>
        </div>
      </section>

      <section aria-labelledby="approach" className="container-x grid gap-12 border-b border-line py-20 md:grid-cols-12 md:py-28">
        <h2 id="approach" className="label md:col-span-3">
          Approach
        </h2>
        <ol className="md:col-span-9">
          {s.approach.map((a, n) => (
            <li key={a} className="grid grid-cols-[3rem_1fr] border-t border-line py-7 text-[clamp(1.1rem,1.6vw,1.4rem)] leading-snug" data-reveal>
              <span className="font-mono text-[12px] leading-[2] text-dim">{String(n + 1).padStart(2, "0")}</span>
              {a}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="deliverables" className="container-x grid gap-12 py-20 md:grid-cols-12 md:py-28">
        <h2 id="deliverables" className="label md:col-span-3">
          Deliverables
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 md:col-span-9">
          {s.deliverables.map((d, i) => (
            <li key={d} className="panel flex items-baseline gap-4 px-6 py-6 text-[16px]" data-spot>
              <span className="font-mono text-[13px] text-accent">{i + 1}.0</span>
              {d}
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related" className="container-x grid gap-12 border-t border-line py-20 md:grid-cols-12">
          <h2 id="related" className="label md:col-span-3">
            Related work
          </h2>
          <ul className="md:col-span-9">
            {related.map((w) => (
              <li key={w.slug}>
                <Link href={`/works/${w.slug}`} className="group flex items-center justify-between border-t border-line py-6 text-[clamp(1.3rem,2vw,1.8rem)]">
                  {w.title}
                  <ArrowUpRight className="size-5 text-mute group-hover:text-fg" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-x border-t border-line py-14">
        <Link href={`/services/${next.slug}`} className="group flex items-center justify-between gap-6">
          <span>
            <span className="label block">Next capability</span>
            <span className="mt-3 block text-[clamp(1.6rem,3.4vw,3rem)] font-medium tracking-tight transition-colors group-hover:text-cyan">{next.title}</span>
          </span>
          <ArrowUpRight className="size-7 shrink-0 text-mute group-hover:text-fg" aria-hidden />
        </Link>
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
          url: `${site.url}/services/${s.slug}`,
        }}
      />
    </div>
  );
}
