import Link from "next/link";
import { divisions, manifesto, principles, pillars, site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ZeroGravity } from "@/components/ui/ZeroGravity";
import { CapsuleText } from "@/components/about/CapsuleText";
import { ParticleTwist } from "@/components/about/ParticleTwist";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Item, Reveal, SplitHeading, Stagger } from "@/components/motion";

export const metadata = pageMetadata({
  title: "About",
  description:
    "VandLabs is an independent digital engineering studio in Wyoming. We understand businesses, identify operational opportunities and engineer the systems that help them grow.",
  path: "/about",
  ownImage: true,
});

const img = (n: string) => `/images/disciplines/fabric/${n}.webp`;
/* Decorative capsules for the first "How we think" paragraph, each set before the word it shows. */
const thinkCapsules = [
  { before: "interface", src: "/images/about-capsules/interface.webp" },
  { before: "observation", src: "/images/about-capsules/observation.webp" },
  { before: "infrastructure", src: "/images/about-capsules/infrastructure.webp" },
];

const disciplines = [
  { label: "Strategy", image: img("strategy") },
  { label: "Brand identity", image: img("brand-identity") },
  { label: "Website design", image: img("website-design") },
  { label: "Custom software", image: img("custom-software") },
  { label: "Artificial intelligence", image: img("artificial-intelligence") },
  { label: "Automation", image: img("automation") },
  { label: "Data", image: img("data") },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        theme="warm"
        label="About VandLabs"
        title="We understand businesses before we design for them."
        intro="VandLabs is an independent digital engineering studio. We identify where a business is held back, then design and engineer the brand, software and automation that move it forward."
        crumbs={[{ label: "About", href: "/about" }]}
      />

      <section data-theme="warm" aria-labelledby="approach-title" className="py-16 md:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <h2 id="approach-title" className="t-eyebrow lg:col-span-3">
            How we think
          </h2>
          <div className="space-y-8 lg:col-span-9">
            {manifesto.map((p, i) => (
              <p key={i} className={i === 0 ? "t-h2 max-w-[30ch] font-medium" : "t-body max-w-[62ch] text-mute"} data-reveal>
                {i === 0 ? <CapsuleText text={p} capsules={thinkCapsules} /> : p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* decorative particle band in the space between the two sections */}
      <ParticleTwist />

      <section data-theme="night" aria-labelledby="disciplines-title" className="py-16 md:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Reveal as="p" y={12} className="t-eyebrow">One team</Reveal>
              <SplitHeading as="h2" id="disciplines-title" className="t-section mt-4 max-w-[18ch]" text="Seven disciplines, one fabric." />
            </div>
            <p className="max-w-[40ch] text-[15px] text-mute">Drag a card and throw it. Every discipline is connected to the others.</p>
          </div>
          <div className="mt-10" data-reveal="clip">
            <ZeroGravity items={disciplines} className="h-[min(78svh,620px)] min-h-[480px] border border-line bg-ink-2" />
          </div>
        </div>
      </section>

      <section data-theme="warm" aria-labelledby="believe" className="py-16 md:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <h2 id="believe" className="t-eyebrow lg:col-span-3">
            What we believe
          </h2>
          <ol className="lg:col-span-9">
            {principles.map((p, i) => (
              <li key={p} className="grid grid-cols-[3rem_1fr] border-t border-line py-6 text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] leading-snug" data-reveal>
                <span className="font-mono text-[13px] leading-[2] text-accent">{String(i + 1).padStart(2, "0")}</span>
                {p}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section data-theme="warm" aria-labelledby="pillars" className="py-16 md:py-24">
        <div className="container-x">
          <h2 id="pillars" className="t-eyebrow">
            Principles in practice
          </h2>
          <Stagger as="div" gap={0.1} className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
            {pillars.map((p) => (
              <Item as="div" key={p.title} className="bg-ink p-6 md:p-10">
                <h3 className="t-card">{p.title}</h3>
                <p className="mt-4 text-[16px] leading-[1.6] text-mute">{p.body}</p>
              </Item>
            ))}
          </Stagger>
          <dl className="mt-16 grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
            <div>
              <dt className="t-eyebrow">Divisions</dt>
              <dd className="mt-3 flex flex-col text-[17px]">
                <Link href="/studio" className="text-link self-start">
                  {divisions.studio.name}
                </Link>
                <Link href="/intelligence" className="text-link self-start">
                  {divisions.intelligence.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="t-eyebrow">Studio</dt>
              <dd className="mt-3 text-[17px]">{site.location}</dd>
            </div>
            <div>
              <dt className="t-eyebrow">Contact</dt>
              <dd className="mt-3 text-[17px]">
                <a href={`mailto:${site.email}`} className="text-link">
                  {site.email}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
