import Image from "next/image";
import Link from "next/link";
import { automotive, works, type Work } from "@/lib/content";
import { ProductPreview } from "@/components/home/ProductPreview";
import { Item, Reveal, SplitHeading, Stagger } from "@/components/motion";

function Facts({ w }: { w: Work }) {
  const b = w.brief;
  if (!b) return null;
  const rows: [string, string][] = [
    ["Problem", b.problem],
    ["What we did", b.delivered],
    ["Approach", b.approach],
    ["Outcome", w.outcomes[0] ?? "Results will be published once they are confirmed with the client."],
  ];
  return (
    <dl className="mt-6 grid gap-x-8 border-t border-line sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="border-b border-line py-4">
          <dt className="t-eyebrow">{k}</dt>
          <dd className={`mt-1.5 text-[16px] leading-[1.55] ${k === "Outcome" && !w.outcomes[0] ? "text-mute" : ""}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Cover({ w, sizes, ratio }: { w: Work; sizes: string; ratio: string }) {
  if (!w.cover) return null;
  return (
    <span className={`block overflow-hidden bg-ink-3 ${ratio}`} data-reveal="clip">
      <Image
        src={w.cover.src}
        alt={w.cover.alt}
        width={w.cover.width}
        height={w.cover.height}
        sizes={sizes}
        style={{ objectPosition: w.focus, viewTransitionName: `work-${w.slug}` }}
        className="h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]"
      />
    </span>
  );
}

/**
 * Screen 2. Editorial paper chapter. Bhoomi Builders leads at full weight, SimplYes sits offset
 * beside it, and Automotive Intelligence follows as a technical preview of the in-house product.
 */
export function SelectedWork() {
  const [lead, second] = works.filter((w) => w.published);
  return (
    <section id="work" data-theme="paper" aria-labelledby="work-title" className="scroll-mt-16 py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Reveal as="p" y={12} className="t-eyebrow">Selected work</Reveal>
            <SplitHeading as="h2" id="work-title" className="t-section mt-4 max-w-[14ch]" text="Work for businesses that needed more than a website." />
          </div>
          <Link href="/works" className="text-link">
            All work <span className="arrow" aria-hidden>↗</span>
          </Link>
        </div>

        <Stagger gap={0.16} className="mt-14 grid gap-x-[clamp(1.5rem,3vw,3.5rem)] gap-y-16 lg:mt-20 lg:grid-cols-12">
          {lead ? (
            <Item as="article" y={48} className="lg:col-span-7">
              <Link href={`/works/${lead.slug}`} data-cursor="View" className="group block" aria-label={`${lead.title} case study`}>
                <Cover w={lead} sizes="(min-width: 1024px) 58vw, 100vw" ratio="aspect-[4/3]" />
              </Link>
              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="t-card">
                  <Link href={`/works/${lead.slug}`} className="hover:text-accent">
                    {lead.client}
                  </Link>
                </h3>
                <p className="t-eyebrow">
                  {lead.industry} · {lead.year}
                </p>
              </div>
              <Facts w={lead} />
              <Link href={`/works/${lead.slug}`} className="text-link mt-4">
                Read the case study <span className="arrow" aria-hidden>↗</span>
              </Link>
            </Item>
          ) : null}

          {second ? (
            <Item as="article" y={48} className="lg:col-span-5 lg:pt-[18%]">
              <Link href={`/works/${second.slug}`} data-cursor="View" className="group block" aria-label={`${second.title} case study`}>
                <Cover w={second} sizes="(min-width: 1024px) 40vw, 100vw" ratio="aspect-[4/5]" />
              </Link>
              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="t-card">
                  <Link href={`/works/${second.slug}`} className="hover:text-accent">
                    {second.client}
                  </Link>
                </h3>
                <p className="t-eyebrow">
                  {second.industry} · {second.year}
                </p>
              </div>
              <Facts w={second} />
              <Link href={`/works/${second.slug}`} className="text-link mt-4">
                Read the case study <span className="arrow" aria-hidden>↗</span>
              </Link>
            </Item>
          ) : null}

          <Item as="article" y={48} className="theme-dark grid overflow-hidden border border-line lg:col-span-12 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-8 p-6 md:p-10 lg:col-span-5">
              <div>
                <p className="flex flex-wrap items-center gap-3">
                  <span className="t-eyebrow">Technical preview</span>
                  <span className="inline-flex h-7 items-center gap-2 border border-line-2 px-2.5 font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-fg">
                    <span className="size-1.5 rounded-full bg-signal" aria-hidden />
                    {automotive.status}
                  </span>
                </p>
                <h3 className="t-h2 mt-5">{automotive.name}</h3>
                <p className="t-body mt-4 max-w-[44ch] text-mute">{automotive.summary}</p>
              </div>
              <Link href={`/products/${automotive.slug}`} className="text-link self-start">
                See the product <span className="arrow" aria-hidden>↗</span>
              </Link>
            </div>
            <div className="relative border-t border-line bg-ink-2 p-4 md:p-6 lg:col-span-7 lg:border-l lg:border-t-0">
              <ProductPreview />
            </div>
          </Item>
        </Stagger>
      </div>
    </section>
  );
}
