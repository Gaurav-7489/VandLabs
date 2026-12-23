import Image from "next/image";
import Link from "next/link";
import { divisions, services } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Contact as FinalCta } from "@/components/home/Contact";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "Brand identity, website design and development, custom software, AI engineering and automation, and data and business intelligence, from one team.",
  path: "/services",
  ownImage: true,
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        label="Services"
        title="Five services, one team."
        intro="We start with the problem the business has, then combine the services needed to solve it. Most projects use more than one."
        crumbs={[{ label: "Services", href: "/services" }]}
      />
      {(["studio", "intelligence"] as const).map((d) => (
        <section key={d} data-theme={d} aria-labelledby={`div-${d}`} className="pb-20 md:pb-28">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-8">
              <div>
                <h2 id={`div-${d}`} className="t-section">
                  {divisions[d].name}
                </h2>
                <p className="mt-3 max-w-[52ch] text-[18px] text-mute">{divisions[d].line}</p>
              </div>
              <Link href={`/${d}`} className="text-link">
                About {d === "studio" ? "Studio" : "Intelligence"} <span className="arrow" aria-hidden>↗</span>
              </Link>
            </div>
            <ol className="mt-12 space-y-16 md:mt-16 md:space-y-28">
              {services
                .filter((s) => s.division === d)
                .map((s, i) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="group grid items-end gap-x-6 gap-y-7 md:grid-cols-12">
                      <span
                        data-reveal="clip"
                        className={`relative block overflow-hidden bg-ink-2 ${i % 2 ? "aspect-[4/3] md:order-2 md:col-span-7 md:col-start-6" : "aspect-[16/10] md:col-span-6"}`}
                      >
                        <Image loading="eager" src={s.image.src} alt={s.image.alt} fill sizes="(min-width: 768px) 56vw, 100vw" data-zoom className="object-cover" />
                      </span>
                      <span className={`block ${i % 2 ? "md:order-1 md:col-span-4" : "md:col-span-5 md:col-start-8"}`} data-reveal>
                        <span className="t-h2 link-underline">{s.title}</span>
                        <span className="t-body mt-5 block max-w-[46ch] text-mute">{s.intro}</span>
                        <span className="mt-4 block max-w-[46ch] text-[16px] leading-[1.6] text-soft">{s.capabilities.map((c) => c.title).join(", ")}</span>
                        <span className="text-link mt-5">
                          Explore {s.short === "AI and automation" || s.short === "Data and BI" ? s.short : s.short.toLowerCase()} <span className="arrow" aria-hidden>↗</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
            </ol>
          </div>
        </section>
      ))}
      <FinalCta />
    </>
  );
}
