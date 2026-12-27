import Image from "next/image";
import Link from "next/link";
import { automotive, projects, works, type Work } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PointerDepth } from "@/components/ui/PointerDepth";
import { ProductPreview } from "@/components/home/ProductPreview";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Reveal, SplitHeading } from "@/components/motion";
import { SharedCover } from "@/components/motion/PageTransition";
import { ProjectSheetProvider } from "@/components/works/ProjectSheet";
import { WorkRing } from "@/components/works/WorkRing";
import { SiteStack } from "@/components/works/SiteStack";
import { ProductDesk } from "@/components/works/ProductDesk";
import { LabReel } from "@/components/works/LabReel";
import { WorkIndex } from "@/components/works/WorkIndex";

export const metadata = pageMetadata({
  title: "Work",
  description: "Websites, products, showrooms and experiments from VandLabs: Bhoomi Builders, SimplYes, SCK Aviation, Mypharma, our own dealership platform and more.",
  path: "/works",
  ownImage: true,
});

const pick = (...slugs: string[]) => slugs.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);
/** The screens that stand in the ring, clockwise from the front. */
const RING = pick("sck-aviation", "money-machine", "asian-automobiles", "ai-hr", "mypharma", "vluce", "seatlock", "sales-buddy", "extrovert", "loading-systems", "valmont-realty", "luxe-motors", "best-education-abroad");
/** The websites that get a screen each. */
const SITES = pick("sck-aviation", "mypharma", "asian-automobiles", "best-education-abroad", "loading-systems", "rev-tarot");

/**
 * A case study at full width: the picture opens, its name crosses the edge, the story stands beside.
 * `again`: this case is already on the page, so its picture is not the one that travels to the case study.
 */
function Case({ w, className = "", again = false }: { w: Work; className?: string; again?: boolean }) {
  const cover = w.cover ? (
    <span className="block aspect-[4/3] overflow-hidden bg-ink-3 md:aspect-auto md:h-[92svh]" data-grow>
      <Image src={w.cover.src} alt={w.cover.alt} width={w.cover.width} height={w.cover.height} sizes="(min-width: 768px) 100vw, 160vw" style={{ objectPosition: w.focus }} data-zoom className="h-full w-full object-cover" />
    </span>
  ) : null;
  return (
    <article className={className}>
      <Link href={`/works/${w.slug}`} className="block" aria-label={`${w.title} case study`}>
        {cover && !again ? <SharedCover slug={w.slug}>{cover}</SharedCover> : cover}
      </Link>
      <div className="container-x mt-8 grid gap-x-6 gap-y-6 md:mt-12 lg:grid-cols-12">
        <h2 className="t-display lg:col-span-6">{w.title}</h2>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="t-lead">{w.brief?.delivered ?? w.summary}</p>
          <p className="mt-4 text-[17px] text-mute">
            {w.industry}, {w.year}
          </p>
          <Link href={`/works/${w.slug}`} className="text-link mt-5">
            Read the case study <span className="arrow" aria-hidden>↗</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function WorksPage() {
  const [lead, ...others] = works.filter((w) => w.published);
  return (
    <ProjectSheetProvider projects={projects.filter((p) => !p.href).map(({ slug, name, state, line, about, made, live, image, alt, phone }) => ({ slug, name, state, line, about, made, live, image, alt, phone }))}>
      <WorkRing lead={{ slug: lead.slug, title: lead.title, cover: lead.cover, focus: lead.focus, summary: lead.brief?.delivered ?? lead.summary }} ring={RING.map(({ slug, name, line, image, href }) => ({ slug, name, line, image, href }))}>
        <div className="container-x flex h-full flex-col pb-6 pt-24 md:pb-10 md:pt-28">
          <Breadcrumbs items={[{ label: "Work", href: "/works" }]} />
          <h1 className="t-hero relative -top-[2.5svh] my-auto text-center hero-in md:-top-[7svh]">
            Work you{" "}
            <br />
            can open.
          </h1>
          <p className="max-w-[34ch] text-[17px] leading-[1.45] text-mute hero-in" style={{ ["--i" as string]: 1 }}>
            Real screens from things we have designed and built. Spin the ring, pick one, or scroll.
          </p>
        </div>
      </WorkRing>
      {/* with reduced motion the ring stays at rest, so its case study is told here */}
      <Case w={lead} again className="hidden pt-16 motion-reduce:block" />

      {others.map((w) => (
        <Case key={w.slug} w={w} className="pt-28 md:pt-44" />
      ))}

      <section data-scene="ribbon" data-ambient="0.5" aria-labelledby="sites">
        <div className="container-x grid gap-6 pb-16 pt-32 md:pb-24 md:pt-52 lg:grid-cols-12">
          <SplitHeading as="h2" id="sites" className="t-section lg:col-span-7" text="Every business gets its own world." />
          <Reveal as="p" delay={0.12} className="t-lead text-mute lg:col-span-4 lg:col-start-9 lg:self-end">
            Six websites, each in its own colors. They scroll as you do.
          </Reveal>
        </div>
        <SiteStack sites={SITES} />
      </section>

      <section data-scene="structure" data-ambient="0.55" aria-labelledby="software" className="overflow-hidden pt-32 md:pt-48">
        <div className="container-x">
          <SplitHeading as="h2" id="software" className="t-section max-w-[16ch]" text="Software people sign in to." />
          <div className="mt-16 grid items-center gap-x-6 gap-y-10 md:mt-24 lg:grid-cols-12">
            <div className="lg:order-2 lg:col-span-8 lg:-mr-[4vw]">
              <PointerDepth shift={2}>
                <ProductPreview depth />
              </PointerDepth>
            </div>
            <div className="lg:col-span-4">
              <h3 className="t-h2">{automotive.name}</h3>
              <p className="mt-4 max-w-[38ch] text-[18px] leading-[1.45]">{automotive.summary}</p>
              <p className="mt-3 text-[16px] text-mute">In-house product. {automotive.status}.</p>
              <Link href={`/products/${automotive.slug}`} className="text-link mt-6">
                See the product <span className="arrow" aria-hidden>↗</span>
              </Link>
            </div>
          </div>
          <div className="mt-28 md:mt-44">
            <ProductDesk />
          </div>
        </div>
      </section>

      <section data-scene="ribbon" data-ambient="0.5" aria-labelledby="lab" className="overflow-hidden pt-32 md:pt-52">
        <div className="container-x grid gap-6 lg:grid-cols-12">
          <SplitHeading as="h2" id="lab" className="t-section lg:col-span-7" text="Showrooms, and things we tried first." />
          <Reveal as="p" delay={0.12} className="t-lead text-mute lg:col-span-4 lg:col-start-9 lg:self-end">
            Dealership templates with sample stock, then hackathon entries, college projects and prototypes.
          </Reveal>
        </div>
        <LabReel />
      </section>

      <section id="everything" data-scene="ribbon" data-ambient="0.4" aria-labelledby="index" className="scroll-mt-16 pb-28 pt-32 md:pb-44 md:pt-52">
        <div className="container-x">
          <SplitHeading as="h2" id="index" className="t-section" text="Everything, by name." />
          <div className="mt-10 md:mt-14">
            <WorkIndex projects={projects.map(({ slug, name, kind, line, state, image, href }) => ({ slug, name, kind, line, state, image, href }))} />
          </div>
        </div>
      </section>
      <FinalCta />
    </ProjectSheetProvider>
  );
}
