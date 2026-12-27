import Image from "next/image";
import Link from "next/link";
import { divisions, manifesto, site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Beliefs } from "@/components/about/Beliefs";
import { CapsuleText } from "@/components/about/CapsuleText";
import { PiecesScene } from "@/components/about/PiecesScene";
import { ParticleTwist } from "@/components/about/ParticleTwist";
import { TownMap } from "@/components/about/TownMap";
import { Working } from "@/components/about/Working";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Guide } from "@/components/home/Guide";
import { Reveal, SplitHeading } from "@/components/motion";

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
      <PiecesScene>
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem]">
          <Breadcrumbs items={[{ label: "About", href: "/about" }]} />
        </div>
        <div className="container-x pb-[clamp(1.5rem,6svh,4rem)]">
          <h1 id="page-title" className="t-display hero-in max-w-[13ch]">We understand businesses before we design for them.</h1>
          <p className="t-lead hero-in mt-5 max-w-[36ch]" style={{ ["--i" as string]: 1 }}>VandLabs is an independent digital engineering studio in {site.location}.</p>
        </div>
      </PiecesScene>

      <section id="think" aria-labelledby="approach-title" className="py-20 md:py-32">
        <div className="container-x">
          <h2 id="approach-title" className="t-section" data-reveal>How we think</h2>
          <p className="mt-10 text-[clamp(2rem,1rem+3vw,4.25rem)] font-[560] leading-[1.08] tracking-[-0.045em] md:mt-16" data-reveal>
            <CapsuleText text={manifesto[0]} capsules={thinkCapsules} />
          </p>
          <ul className="mt-20 grid gap-14 md:mt-32 md:gap-24">
            {manifesto.slice(1).map((p) => {
              const cut = p.indexOf(". ") + 1 || p.indexOf(" through "); // the first statement is set large, what follows from it small
              return (
                <li key={p} className="grid gap-x-[6vw] gap-y-4 lg:grid-cols-[1.25fr_1fr] lg:items-end">
                  <p className="t-h2 max-w-[24ch]" data-reveal>{p.slice(0, cut)}</p>
                  <p className="max-w-[48ch] text-[17px] leading-[1.55] text-mute lg:pb-1" data-reveal>{p.slice(cut + 1)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* decorative particle band in the space between the two sections */}
      <ParticleTwist />

      <Beliefs />
      <Working />
      <TownMap />

      <section id="halves" aria-labelledby="halves-title" className="py-20 md:py-32">
        <div className="container-x lead-pair">
          <SplitHeading as="h2" id="halves-title" className="t-display max-w-[10ch]" text="One team," accent="two halves." />
          <Reveal as="p" delay={0.15}>We identify where a business is held back, then design and engineer the brand, software and automation that move it forward.</Reveal>
        </div>
        <ul className="container-x mt-12 grid gap-x-[4vw] gap-y-16 md:mt-20 md:grid-cols-2">
          {(["studio", "intelligence"] as const).map((k, i) => (
            <li key={k} className={i ? "md:mt-28" : ""}>
              <Link href={`/${k}`} className="group block">
                <span className="relative block aspect-[4/3] overflow-hidden" aria-hidden>
                  {(["", "-day"] as const).map((t) => (
                    <Image key={t} src={`/images/divisions/${k === "studio" ? "studio-plane" : "intelligence-tree"}${t}.webp`} alt="" fill sizes="(min-width: 768px) 46vw, 92vw" data-zoom className={`object-cover [mask:radial-gradient(closest-side,#000_64%,transparent)] ${t ? "by-day" : "by-night"}`} />
                  ))}
                </span>
                <span className="t-section link-underline mt-4 inline-block">{k === "studio" ? "Studio" : "Intelligence"}</span>{" "}
                <span className="t-lead mt-4 block max-w-[34ch] text-mute">{divisions[k].line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Guide stops={[{ at: "#think", name: "how we think" }, { at: "#believe", name: "what we believe" }, { at: "#newark", name: "where we are" }, { at: "#halves", name: "the two halves" }, { at: "[aria-labelledby=cta-title]", name: "contact" }]} />
      <FinalCta />
    </>
  );
}
