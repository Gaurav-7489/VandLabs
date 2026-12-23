import Link from "next/link";
import { divisions, manifesto, principles, pillars, site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { CapsuleText } from "@/components/about/CapsuleText";
import { ParticleTwist } from "@/components/about/ParticleTwist";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Item, Stagger } from "@/components/motion";

export const metadata = pageMetadata({
  title: "About",
  description:
    "VandLabs is an independent digital engineering studio in Newark, Delaware. We understand businesses, identify operational opportunities and engineer the systems that help them grow.",
  path: "/about",
  ownImage: true,
});

/* Decorative capsules for the first "How we think" paragraph, each set before the word it shows. */
const thinkCapsules = [
  { before: "interface", src: "/images/about-capsules/interface.webp" },
  { before: "observation", src: "/images/about-capsules/observation.webp" },
  { before: "infrastructure", src: "/images/about-capsules/infrastructure.webp" },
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

      <section data-theme="warm" aria-labelledby="approach-title" className="py-20 md:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <h2 id="approach-title" className="t-card lg:col-span-3">
            How we think
          </h2>
          <div className="space-y-8 lg:col-span-9">
            {manifesto.map((p, i) => (
              <p key={i} className={i === 0 ? "text-[clamp(2rem,1rem+3vw,4.25rem)] font-[560] leading-[1.08] tracking-[-0.045em]" : "t-lead max-w-[52ch] text-mute"} data-reveal>
                {i === 0 ? <CapsuleText text={p} capsules={thinkCapsules} /> : p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* decorative particle band in the space between the two sections */}
      <ParticleTwist />

      <section data-theme="warm" aria-labelledby="believe" className="py-20 md:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <h2 id="believe" className="t-section lg:col-span-4">
            What we believe
          </h2>
          <ol className="rows lg:col-span-7 lg:col-start-6">
            {principles.map((p) => (
              <li key={p} className="py-6 text-[clamp(1.375rem,1.1rem+1vw,2rem)] font-[500] leading-[1.2] tracking-[-0.03em]" data-reveal>
                {p}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section data-theme="warm" aria-labelledby="pillars" className="py-20 md:py-32">
        <div className="container-x">
          <h2 id="pillars" className="t-section">
            Principles in practice
          </h2>
          <Stagger as="div" gap={0.1} className="columns mt-14 md:grid-cols-3">
            {pillars.map((p) => (
              <Item as="div" key={p.title}>
                <h3 className="t-h2">{p.title}</h3>
                <p className="mt-4 text-[17px] leading-[1.5] text-mute">{p.body}</p>
              </Item>
            ))}
          </Stagger>
          <dl className="mt-24 grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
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
