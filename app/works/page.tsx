import Image from "next/image";
import Link from "next/link";
import { automotive, works } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { PaperWaves } from "@/components/works/PaperWaves";
import { ProductPreview } from "@/components/home/ProductPreview";
import { PointerDepth } from "@/components/ui/PointerDepth";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Item, Stagger } from "@/components/motion";

export const metadata = pageMetadata({
  title: "Work",
  description: "Selected work from VandLabs: brand identities, websites and platforms for Bhoomi Builders and SimplYes, and our in-house product.",
  path: "/works",
  ownImage: true,
});

export default function WorksPage() {
  const published = works.filter((w) => w.published);
  return (
    <>
      <PaperWaves>
        <PageHero
          theme="paper"
          label="Work"
          title="Work we can show you."
          intro="Each project starts with how the business operates. These are the engagements we can share publicly, documented without inflated numbers."
          crumbs={[{ label: "Work", href: "/works" }]}
        />
        <section data-theme="paper" aria-label="Case studies" className="pb-20 md:pb-28">
          <div className="container-x">
            <Stagger as="ul" gap={0.15} className="grid gap-x-[clamp(1.5rem,3vw,3.5rem)] gap-y-20 md:grid-cols-2">
              {published.map((w, i) => (
                <Item as="li" y={48} key={w.slug} className={i % 2 ? "md:pt-28" : ""}>
                  <Link href={`/works/${w.slug}`} className="group block" aria-label={`${w.title} case study`}>
                    {w.cover ? (
                      <span className="block aspect-[4/5] overflow-hidden bg-ink-3">
                        <Image loading="eager"
                          src={w.cover.src}
                          alt={w.cover.alt}
                          width={w.cover.width}
                          height={w.cover.height}
                          priority={i === 0}
                          sizes="(min-width: 768px) 46vw, 100vw"
                          style={{ objectPosition: w.focus, viewTransitionName: `work-${w.slug}` }}
                          className="h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]"
                        />
                      </span>
                    ) : null}
                    <span className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
                      <span className="t-h2 group-hover:text-accent">{w.title}</span>
                      <span className="t-eyebrow">
                        {w.industry} · {w.year}
                      </span>
                    </span>
                    <span className="mt-3 block max-w-[52ch] text-[16px] leading-[1.55] text-mute">{w.brief?.problem ?? w.summary}</span>
                    <span className="mt-4 flex flex-wrap gap-2">
                      {w.services.map((s) => (
                        <span key={s} className="inline-flex h-8 items-center border border-line-2 px-3 text-[14px]">
                          {s}
                        </span>
                      ))}
                    </span>
                  </Link>
                </Item>
              ))}
            </Stagger>
          </div>
        </section>
      </PaperWaves>

      <section data-theme="graphite" aria-labelledby="inhouse" className="py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="t-eyebrow">In-house product · {automotive.status}</p>
            <h2 id="inhouse" className="t-h2 mt-4">
              {automotive.name}
            </h2>
            <p className="t-body mt-4 max-w-[46ch] text-mute">{automotive.summary}</p>
            <Link href={`/products/${automotive.slug}`} className="btn btn-ghost mt-8">
              See the product
            </Link>
          </div>
          <div className="border border-line bg-ink-2 p-4 md:p-6 lg:col-span-7">
            <PointerDepth shift={2}>
              <ProductPreview depth />
            </PointerDepth>
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
