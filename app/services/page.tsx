import Image from "next/image";
import Link from "next/link";
import { divisions, services } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Item, Stagger } from "@/components/motion";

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
                <h2 id={`div-${d}`} className="t-h2">
                  {divisions[d].name}
                </h2>
                <p className="mt-2 max-w-[52ch] text-[16px] text-mute">{divisions[d].line}</p>
              </div>
              <Link href={`/${d}`} className="text-link">
                About {d === "studio" ? "Studio" : "Intelligence"} <span className="arrow" aria-hidden>↗</span>
              </Link>
            </div>
            <Stagger as="ol" gap={0.12} className="mt-8 grid gap-6">
              {services
                .filter((s) => s.division === d)
                .map((s) => (
                  <Item as="li" y={40} whileHover={{ y: -6 }} key={s.slug}>
                    <Link
                      href={`/services/${s.slug}`}
                      className="group grid overflow-hidden border border-line bg-ink-2 transition-colors duration-200 hover:border-line-2 md:grid-cols-12"
                    >
                      <span className="relative block aspect-[16/9] md:col-span-5 md:aspect-auto md:min-h-[300px]">
                        <Image loading="eager"
                          src={s.image.src}
                          alt={s.image.alt}
                          fill
                          sizes="(min-width: 768px) 40vw, 100vw"
                          className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]"
                        />
                      </span>
                      <span className="flex flex-col p-6 md:col-span-7 md:p-10">
                        <span className="font-mono text-[13px] text-accent">{s.index}</span>
                        <span className="t-h2 mt-3">{s.title}</span>
                        <span className="t-body mt-4 max-w-[56ch] text-mute">{s.intro}</span>
                        <span className="mt-6 flex flex-wrap gap-2">
                          {s.capabilities.map((c) => (
                            <span key={c.id} className="inline-flex h-8 items-center border border-line-2 px-3 text-[14px]">
                              {c.title}
                            </span>
                          ))}
                        </span>
                        <span className="text-link mt-auto self-start pt-6">
                          Explore {s.short.toLowerCase()} <span className="arrow" aria-hidden>↗</span>
                        </span>
                      </span>
                    </Link>
                  </Item>
                ))}
            </Stagger>
          </div>
        </section>
      ))}
      <FinalCta />
    </>
  );
}
