import Image from "next/image";
import Link from "next/link";
import { products, divisions, services, works, type Division } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Item, Reveal, SplitHeading, Stagger } from "@/components/motion";

const HERO_IMAGE = {
  studio: { src: "/images/disciplines/branding-b.webp", alt: "Studio render: identity pieces and interface frames arranged on a desk under warm light" },
  intelligence: { src: "/images/disciplines/ai-b.webp", alt: "Intelligence render: a glowing network of connected nodes in deep blue" },
};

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
        aside={
          <div className="relative aspect-[4/5] overflow-hidden border border-line bg-ink-2 lg:aspect-[4/5]">
            <Image src={HERO_IMAGE[division].src} alt={HERO_IMAGE[division].alt} fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
        }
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
            <Reveal as="p" y={12} className="t-eyebrow">What it solves</Reveal>
            <SplitHeading as="h2" id="solves" className="t-h2 mt-4 max-w-[16ch]" text="The problems we are usually asked to fix." />
          </div>
          <Stagger as="ul" gap={0.08} className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:col-span-8">
            {SOLVES[division].map((x) => (
              <Item as="li" key={x.t} className="bg-ink p-6 md:p-8">
                <h3 className="text-[19px] font-medium tracking-[-0.015em]">{x.t}</h3>
                <p className="mt-2 text-[16px] leading-[1.55] text-mute">{x.b}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="services" data-theme={division} aria-labelledby="caps" className="scroll-mt-20 pb-20 md:pb-28">
        <div className="container-x">
          <Reveal as="p" y={12} className="t-eyebrow">Services</Reveal>
          <h2 id="caps" className="t-section mt-4">
            What {division === "studio" ? "Studio" : "Intelligence"} delivers.
          </h2>
          <Stagger as="div" gap={0.1} className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {caps.map((s) => (
              <Item key={s.slug} y={40} whileHover={{ y: -8 }} className="flex">
              <Link href={`/services/${s.slug}`} className="group flex w-full flex-col border border-line bg-ink-2 transition-colors duration-200 hover:border-line-2">
                <span className="relative block aspect-[16/10] overflow-hidden">
                  <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]" />
                </span>
                <span className="flex flex-1 flex-col p-6 md:p-8">
                  <span className="font-mono text-[13px] text-accent">{s.index}</span>
                  <span className="t-card mt-3">{s.title}</span>
                  <span className="mt-3 text-[16px] leading-[1.55] text-mute">{s.proposition}</span>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {s.capabilities.map((c) => (
                      <li key={c.id} className="inline-flex h-8 items-center border border-line-2 px-3 text-[14px]">
                        {c.title}
                      </li>
                    ))}
                  </ul>
                  <span className="text-link mt-auto pt-6">
                    Explore the service <span className="arrow" aria-hidden>↗</span>
                  </span>
                </span>
              </Link>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      {relatedWork.length > 0 || division === "intelligence" ? (
        <section data-theme="paper" aria-labelledby="dw" className="py-20 md:py-28">
          <div className="container-x">
            <p className="t-eyebrow">{division === "studio" ? "Selected work" : "In development"}</p>
            <h2 id="dw" className="t-h2 mt-4">
              {division === "studio" ? "Recent Studio projects." : "Built in-house first."}
            </h2>
            <ul className="mt-10 border-t border-line">
              {relatedWork.map((w) => (
                <li key={w.slug} className="border-b border-line">
                  <Link href={`/works/${w.slug}`} className="group grid items-center gap-4 py-6 sm:grid-cols-[1fr_auto_auto]">
                    <span className="t-card group-hover:text-accent">{w.client}</span>
                    <span className="text-[15px] text-mute">{w.services.join(" · ")}</span>
                    <span className="text-[20px]" aria-hidden>
                      ↗
                    </span>
                  </Link>
                </li>
              ))}
              {division === "intelligence" ? products.map((product) => (
                <li key={product.slug} className="border-b border-line">
                  <Link href={`/products/${product.slug}`} className="group grid items-center gap-4 py-6 sm:grid-cols-[1fr_auto_auto]">
                    <span className="t-card group-hover:text-accent">{product.name}</span>
                    <span className="text-[15px] text-mute">Product · {product.status}</span>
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
          <Reveal as="p" y={12} className="t-eyebrow">The other half of the practice</Reveal>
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
