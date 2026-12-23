import Image from "next/image";
import Link from "next/link";
import { products, divisions, services, works, type Division } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { DivisionHeroVisual } from "@/components/sections/DivisionHeroVisual";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Item, SplitHeading, Stagger } from "@/components/motion";

const SOLVES = {
  studio: [
    { t: "People do not understand what you do", b: "A clear identity and a site that explains the business in seconds." },
    { t: "Every channel looks different", b: "One system of type, color and layout that your team can apply." },
    { t: "Customers struggle to use your product", b: "Interfaces designed around the tasks people actually come to do." },
    { t: "Off-the-shelf software does not fit", b: "Custom tools shaped around how your team already works." },
  ],
  intelligence: [
    { t: "Staff time lost to repetitive work", b: "Automations that move data and trigger the next step on their own." },
    { t: "Enquiries and requests slip through", b: "AI-assisted triage that routes each one, with a person in the loop." },
    { t: "Data in too many places", b: "Pipelines that bring it into one structure you can trust." },
    { t: "Decisions made on old numbers", b: "Dashboards that stay current without anyone assembling them." },
  ],
};

/** Studio and Intelligence share this layout; the chapter color and content change. */
export function DivisionPage({ division }: { division: Division }) {
  const d = divisions[division];
  const otherKey = division === "studio" ? "intelligence" : "studio";
  const other = divisions[otherKey];
  const caps = services.filter((s) => s.division === division);
  const relatedWork = works.filter((w) => w.published && w.serviceSlugs.some((slug) => caps.some((c) => c.slug === slug)));

  return (
    <>
      <PageHero
        theme={division}
        label={d.name}
        title={d.line}
        intro={d.body}
        crumbs={[{ label: division === "studio" ? "Studio" : "Intelligence", href: `/${division}` }]}
        aside={<DivisionHeroVisual division={division} />}
      >
        <div className="btn-row mt-9">
          <Link href="/contact" className="btn btn-primary">
            Start a project
          </Link>
          <a href="#services" className="btn btn-ghost btn-down">
            See the services
          </a>
        </div>
      </PageHero>

      <section data-theme={division} aria-labelledby="solves" className="py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SplitHeading as="h2" id="solves" className="t-h2 max-w-[16ch]" text="The problems we are usually asked to fix." />
          </div>
          <Stagger as="ul" gap={0.08} className="columns sm:grid-cols-2 lg:col-span-8">
            {SOLVES[division].map((x) => (
              <Item as="li" key={x.t}>
                <h3 className="text-[22px] font-[560] leading-tight tracking-[-0.03em]">{x.t}</h3>
                <p className="mt-2 text-[16px] leading-[1.55] text-mute">{x.b}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="services" data-theme={division} aria-labelledby="caps" className="scroll-mt-20 pb-20 md:pb-28">
        <div className="container-x">
          <h2 id="caps" className="t-section" data-reveal>
            What {division === "studio" ? "Studio" : "Intelligence"} delivers.
          </h2>
          <div className="mt-14 space-y-20 md:mt-20 md:space-y-32">
            {caps.map((s, i) => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="group grid items-center gap-x-6 gap-y-7 md:grid-cols-12">
                <span
                  data-reveal="clip"
                  className={`relative block overflow-hidden bg-ink-2 ${
                    i % 2 ? "aspect-[4/3] md:order-2 md:col-span-6 md:col-start-7" : "aspect-[16/10] md:col-span-7 md:-ml-[clamp(1.25rem,4.5vw,5rem)]"
                  }`}
                >
                  <Image loading="eager" src={s.image.src} alt={s.image.alt} fill sizes="(min-width: 768px) 58vw, 100vw" data-zoom className="object-cover" />
                </span>
                <span className={`block ${i % 2 ? "md:order-1 md:col-span-5" : "md:col-span-4 md:col-start-9"}`} data-reveal>
                  <span className="t-h2 link-underline">{s.title}</span>
                  <span className="t-lead mt-5 block max-w-[34ch] text-mute">{s.proposition}</span>
                  <span className="mt-5 block max-w-[44ch] text-[16px] leading-[1.6] text-soft">{s.capabilities.map((c) => c.title).join(", ")}</span>
                  <span className="text-link mt-6">
                    Explore the service <span className="arrow" aria-hidden>↗</span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {relatedWork.length > 0 || division === "intelligence" ? (
        <section data-theme="paper" data-open aria-labelledby="dw" className="py-20 md:py-28">
          <div className="container-x">
            <h2 id="dw" className="t-section">
              {division === "studio" ? "Recent Studio projects." : "Built in-house first."}
            </h2>
            <ul className="mt-10 border-t border-line">
              {relatedWork.map((w) => (
                <li key={w.slug} className="border-b border-line">
                  <Link href={`/works/${w.slug}`} className="group grid items-center gap-x-8 gap-y-2 py-7 sm:grid-cols-[1fr_auto_auto]">
                    <span className="t-h2 link-underline">{w.client}</span>
                    <span className="text-[15px] text-mute">{w.services.join(", ")}</span>
                    <span className="text-[20px]" aria-hidden>
                      ↗
                    </span>
                  </Link>
                </li>
              ))}
              {division === "intelligence" ? products.map((product) => (
                <li key={product.slug} className="border-b border-line">
                  <Link href={`/products/${product.slug}`} className="group grid items-center gap-x-8 gap-y-2 py-7 sm:grid-cols-[1fr_auto_auto]">
                    <span className="t-h2 link-underline">{product.name}</span>
                    <span className="text-[15px] text-mute">{product.status}</span>
                    <span className="text-[20px]" aria-hidden>
                      ↗
                    </span>
                  </Link>
                </li>
              )) : null}
            </ul>
          </div>
        </section>
      ) : null}

      <section data-theme={otherKey} aria-labelledby="other" className="py-20 md:py-24">
        <div className="container-x">
          <p className="text-[17px] text-mute">The other half of the practice</p>
          <Link href={`/${otherKey}`} className="group mt-5 flex flex-wrap items-end justify-between gap-6">
            <span>
              <span id="other" className="t-section block">
                {other.name}
              </span>
              <span className="t-lead mt-5 block max-w-[48ch] text-mute">{other.line}</span>
            </span>
            <span className="btn btn-ghost">Explore {otherKey === "studio" ? "Studio" : "Intelligence"}</span>
          </Link>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
