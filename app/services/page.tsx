import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ServiceSchematic } from "@/components/ui/Schematics";
import { FinalCta } from "@/components/sections/FinalCta";
import { ServicesHub } from "@/components/scenes/ServicesHub";
import { IndustryNetwork } from "@/components/scenes/IndustryNetwork";
import { CapabilityOrbit } from "@/components/scenes/CapabilityOrbit";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "Visual branding, website design and development, AI engineering and automation, and data intelligence: four capabilities engineered as one connected system.",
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
      <section aria-labelledby="hub-title" className="container-x pb-16 pt-20 md:pb-20 md:pt-28">
        <h2 id="hub-title" className="sr-only">
          The four services
        </h2>
        <ServicesHub />
      </section>

      <section aria-label="All services" className="container-x border-t border-line py-20 md:py-28">
        <ol className="border-t border-line">
          {services.map((s) => (
            <li key={s.slug} className="border-b border-line">
              <Link href={`/services/${s.slug}`} className="group grid gap-8 py-12 md:grid-cols-12 md:items-center md:py-16">
                <span className="font-mono text-[12px] text-dim md:col-span-1">{s.index}</span>
                <div className="md:col-span-6">
                  <p className="label mb-4">{s.division === "studio" ? "VandLabs Studio" : "VandLabs Intelligence"}</p>
                  <h2 className="display text-[clamp(2rem,4.4vw,4rem)] transition-colors group-hover:text-soft">{s.title}</h2>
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
      <section aria-labelledby="core-caps" className="container-x border-t border-line py-20 md:py-28">
        <h2 id="core-caps" className="label mb-12">
          Core capabilities
        </h2>
        <CapabilityOrbit />
      </section>
      <IndustryNetwork />
      <FinalCta />
    </>
  );
}

