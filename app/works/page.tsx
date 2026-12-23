import Image from "next/image";
import Link from "next/link";
import { automotive, works } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { PaperWaves } from "@/components/works/PaperWaves";
import { ProductPreview } from "@/components/home/ProductPreview";
import { PointerDepth } from "@/components/ui/PointerDepth";
import { Contact as FinalCta } from "@/components/home/Contact";
import { SharedCover } from "@/components/motion/PageTransition";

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
            <ul className="space-y-24 md:space-y-40">
              {published.map((w, i) => (
                <li key={w.slug}>
                  <Link href={`/works/${w.slug}`} className="group block" aria-label={`${w.title} case study`}>
                    {w.cover ? (
                      <SharedCover slug={w.slug}>
                        <span
                          data-reveal="clip"
                          className={`block overflow-hidden bg-ink-3 ${
                            i % 2 ? "aspect-[4/5] md:ml-auto md:aspect-[5/6] md:w-[56%]" : "aspect-[4/3] md:-mr-[clamp(1.25rem,4.5vw,5rem)] md:aspect-[16/9]"
                          }`}
                        >
                          <span className="block h-full w-full overflow-hidden">
                            <Image
                              src={w.cover.src}
                              alt={w.cover.alt}
                              width={w.cover.width}
                              height={w.cover.height}
                              priority={i === 0}
                              loading={i === 0 ? undefined : "eager"}
                              sizes={i % 2 ? "(min-width: 768px) 56vw, 100vw" : "100vw"}
                              style={{ objectPosition: w.focus }}
                              data-zoom
                              className="h-full w-full object-cover"
                            />
                          </span>
                        </span>
                      </SharedCover>
                    ) : null}
                    <span className={i % 2 ? "relative z-[1] block md:-mt-[24%] md:w-[52%]" : "relative z-[1] block"}>
                      <span className="t-display mt-5 block">
                        <span className="link-underline">{i % 2 ? w.client : w.title}</span>
                      </span>
                      <span className="mt-5 block text-[17px] text-mute">
                        {w.industry}, {w.year}
                      </span>
                      <span className="t-lead mt-5 block max-w-[34ch]">{w.brief?.problem ?? w.summary}</span>
                      <span className="mt-4 block max-w-[46ch] text-[16px] text-mute">{w.services.join(", ")}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </PaperWaves>

      <section data-theme="graphite" aria-labelledby="inhouse" className="overflow-hidden py-24 md:py-36">
        <div className="container-x grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[17px] text-mute">In-house product. {automotive.status}</p>
            <h2 id="inhouse" className="t-section mt-4">
              {automotive.name}
            </h2>
            <p className="t-body mt-6 max-w-[46ch] text-mute">{automotive.summary}</p>
            <Link href={`/products/${automotive.slug}`} className="btn btn-ghost mt-8">
              See the product
            </Link>
          </div>
          <div className="lg:col-span-7 lg:-mr-[4vw]">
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
