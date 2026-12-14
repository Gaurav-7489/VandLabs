import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ServiceSchematic } from "@/components/ui/Schematics";
import { FinalCta } from "@/components/sections/FinalCta";
import { CoreCapabilities } from "@/components/sections/CoreCapabilities";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "Artificial intelligence, business intelligence, intelligent automation, data infrastructure and connected enterprise systems, plus website and brand services, engineered as one connected system.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        label="Services"
        title="Capabilities engineered around how your business works."
        intro="We don't start with deliverables. We start with the operational problem, then combine the disciplines needed to solve it."
      />
      <section data-scene="network brand x=4 alpha=0.22" aria-label="All services" className="container-x py-20 md:py-28">
        <ol className="border-t border-line">
          {services.map((s) => (
            <li key={s.slug} className={`border-b border-line ${s.division === "studio" ? "theme-studio" : "theme-intel"}`}>
              <Link href={`/services/${s.slug}`} className="group grid gap-8 py-12 md:grid-cols-12 md:items-center md:py-16">
                <span className="font-mono text-[12px] text-dim md:col-span-1">{s.index}</span>
                <div className="md:col-span-6">
                  <p className="eyebrow mb-4">{s.division === "studio" ? "VandLabs Studio" : "VandLabs Automotive Intelligence"}</p>
                  <h2 className="t-h2 transition-colors group-hover:text-accent">{s.title}</h2>
                  <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-mute">{s.intro}</p>
                </div>
                <div className="stage hidden aspect-[4/3] md:col-span-4 md:block">
                  <ServiceSchematic index={Number(s.index) - 1} className="absolute inset-0 h-full w-full" />
                </div>
                <ArrowUpRight className="size-6 text-mute transition-colors group-hover:text-fg md:col-span-1 md:justify-self-end" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <CoreCapabilities />
      <FinalCta />
    </>
  );
}
