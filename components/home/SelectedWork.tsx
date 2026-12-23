import Image from "next/image";
import Link from "next/link";
import { automotive, works, type Work } from "@/lib/content";
import { ProductPreview } from "@/components/home/ProductPreview";
import { SharedCover } from "@/components/motion/PageTransition";
import { Reveal, SplitHeading } from "@/components/motion";

/** The project's cover: opens behind a mask, then drifts inside its frame as the page moves. */
function Cover({ w, sizes, ratio }: { w: Work; sizes: string; ratio: string }) {
  if (!w.cover) return null;
  return (
    <SharedCover slug={w.slug}>
      <span className={`block overflow-hidden bg-ink-3 ${ratio}`} data-reveal="clip">
        <span className="block h-full w-full overflow-hidden">
          <Image
            loading="eager"
            src={w.cover.src}
            alt={w.cover.alt}
            width={w.cover.width}
            height={w.cover.height}
            sizes={sizes}
            style={{ objectPosition: w.focus }}
            data-zoom
            className="h-full w-full object-cover"
          />
        </span>
      </span>
    </SharedCover>
  );
}

function Brief({ w, className = "" }: { w: Work; className?: string }) {
  const b = w.brief;
  if (!b) return null;
  const rows: [string, string][] = [
    ["Problem", b.problem],
    ["What we did", b.delivered],
    ["Approach", b.approach],
    ["Outcome", w.outcomes[0] ?? "Results will be published once they are confirmed with the client."],
  ];
  return (
    <dl className={className}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-[17px] font-semibold tracking-[-0.015em]">{k}</dt>
          <dd className="mt-1 text-[17px] leading-[1.45] text-mute">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Screen 2. The light chapter. Three pieces of work, each set its own way: Bhoomi Builders runs off the
 * right edge at full scale with its name laid over it, SimplYes stands as a tall plate beside its story,
 * and Automotive Intelligence closes the chapter in the dark as a technical preview.
 */
export function SelectedWork() {
  const [lead, second] = works.filter((w) => w.published);
  return (
    <section id="work" data-theme="paper" data-open data-scene="ribbon" data-ambient="0.5" aria-labelledby="work-title" className="scroll-mt-16 pt-24 md:pt-36">
      <div className="container-x">
        <div className="grid gap-x-6 gap-y-6 lg:grid-cols-12">
          <SplitHeading as="h2" id="work-title" className="t-section lg:col-span-9" text="Work for businesses that needed more than a website." />
          <Link href="/works" className="text-link self-end justify-self-start lg:col-span-3 lg:justify-self-end">
            All work <span className="arrow" aria-hidden>↗</span>
          </Link>
        </div>
      </div>

      {lead ? (
        <article className="relative mt-16 md:mt-24">
          <Link href={`/works/${lead.slug}`} className="group block pl-[clamp(1.25rem,4.5vw,5rem)] md:pl-[16vw]" aria-label={`${lead.title} case study`}>
            <Cover w={lead} sizes="(min-width: 768px) 84vw, 100vw" ratio="aspect-[4/3] md:aspect-[16/9]" />
          </Link>
          <div className="container-x relative">
            {/* the name crosses from the page onto the picture, dark on the one and light on the other */}
            <h3 className="t-display relative z-[1] -mt-[0.62em] text-white mix-blend-difference" data-reveal>
              <Link href={`/works/${lead.slug}`} className="link-underline">
                Bhoomi
                <br />
                Builders
              </Link>
            </h3>
            <div className="mt-8 grid gap-x-6 gap-y-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-[17px] text-mute">
                  {lead.industry}, {lead.year}
                </p>
                <Link href={`/works/${lead.slug}`} className="text-link mt-3">
                  Read the case study <span className="arrow" aria-hidden>↗</span>
                </Link>
              </div>
              <Brief w={lead} className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:col-span-7 lg:col-start-6" />
            </div>
          </div>
        </article>
      ) : null}

      {second ? (
        <article className="container-x mt-28 grid items-end gap-x-6 gap-y-10 md:mt-44 lg:grid-cols-12">
          <Link href={`/works/${second.slug}`} className="group block md:max-w-[70%] lg:order-2 lg:col-span-6 lg:col-start-7 lg:max-w-none" aria-label={`${second.title} case study`}>
            <Cover w={second} sizes="(min-width: 1024px) 48vw, (min-width: 768px) 70vw, 100vw" ratio="aspect-[4/5]" />
          </Link>
          <div className="lg:order-1 lg:col-span-4 lg:pb-4">
            <h3 className="t-display lg:-mr-[40%] lg:relative lg:z-[1]" data-reveal>
              <Link href={`/works/${second.slug}`} className="link-underline">
                {second.client}
              </Link>
            </h3>
            <p className="mt-5 text-[17px] text-mute">
              {second.industry}, {second.year}
            </p>
            <Brief w={second} className="mt-9 grid gap-6 lg:max-w-[34ch]" />
            <Link href={`/works/${second.slug}`} className="text-link mt-7">
              Read the case study <span className="arrow" aria-hidden>↗</span>
            </Link>
          </div>
        </article>
      ) : null}

      {/* the light chapter ends where the product begins */}
      <article className="theme-dark relative overflow-hidden mt-28 md:mt-44">
        <div className="container-x grid items-center gap-x-6 gap-y-12 py-20 md:py-28 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="flex items-center gap-2.5 text-[17px] text-mute">
              <span className="size-2 rounded-full bg-signal" aria-hidden />
              {automotive.status}
            </p>
            <h3 className="t-section mt-5">{automotive.name}</h3>
            <Reveal as="p" className="t-lead mt-6 max-w-[40ch] text-mute">{automotive.summary}</Reveal>
            <Link href={`/products/${automotive.slug}`} className="text-link mt-6">
              See the product <span className="arrow" aria-hidden>↗</span>
            </Link>
          </div>
          <div className="lg:col-span-7 lg:-mr-[4vw]">
            <div data-settle>
              <ProductPreview />
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
