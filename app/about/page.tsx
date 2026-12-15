import { manifesto, principles, pillars, site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata = pageMetadata({
  title: "About",
  description:
    "VandLabs is not simply a website development agency. We understand businesses, identify operational opportunities and engineer digital systems that enable growth.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        label="About VandLabs"
        title="We understand businesses before we design for them."
        intro="We are not simply a website development agency. We understand businesses, identify operational opportunities and engineer digital systems that enable growth."
      />

      <section aria-labelledby="approach-title" className="container-x grid gap-12 border-b border-line py-20 md:grid-cols-12 md:py-32">
        <h2 id="approach-title" className="label md:col-span-3">
          How we work
        </h2>
        <div className="space-y-10 md:col-span-9">
          {manifesto.map((p, i) => (
            <p
              key={i}
              className={i === 0 ? "max-w-[34ch] text-[clamp(1.5rem,2.6vw,2.4rem)] font-medium leading-[1.2] tracking-tight" : "max-w-2xl text-[17px] leading-relaxed text-mute"}
              data-reveal
            >
              {p}
            </p>
          ))}
        </div>
      </section>

      <section aria-labelledby="believe" className="container-x grid gap-12 border-b border-line py-20 md:grid-cols-12 md:py-28">
        <h2 id="believe" className="label md:col-span-3">
          What we believe
        </h2>
        <ul className="md:col-span-9">
          {principles.map((p, i) => (
            <li key={p} className="grid grid-cols-[3rem_1fr] border-t border-line py-7 text-[clamp(1.15rem,1.8vw,1.6rem)] leading-snug" data-reveal>
              <span className="font-mono text-[12px] leading-[2.2] text-dim">{String(i + 1).padStart(2, "0")}</span>
              {p}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pillars" className="container-x py-20 md:py-28">
        <h2 id="pillars" className="label mb-12">
          Principles in practice
        </h2>
        <div className="mb-10" data-reveal aria-hidden="true">
          <svg viewBox="0 0 1200 40" className="h-10 w-full overflow-visible" focusable="false">
            <path
              d="M6 20H1194"
              pathLength={1}
              fill="none"
              stroke="#141414"
              strokeOpacity="0.35"
              strokeWidth="1"
              className="draw"
              style={{ ["--len" as string]: 1 }}
            />
            {[6, 600, 1194].map((x) => (
              <rect key={x} x={x - 4} y={16} width="8" height="8" fill="#ff650f" transform={`rotate(45 ${x} 20)`} />
            ))}
          </svg>
        </div>
        <div className="grid gap-px bg-line md:grid-cols-3">
          {pillars.map((p) => (
            <div key={p.title} className="bg-ink p-8 md:p-10">
              <h3 className="text-[clamp(1.4rem,2vw,1.9rem)] font-medium tracking-tight">{p.title}</h3>
              <p className="mt-4 text-[15px] leading-relaxed text-mute">{p.body}</p>
            </div>
          ))}
        </div>
        <dl className="mt-20 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
          <div>
            <dt className="label">Divisions</dt>
            <dd className="mt-3 text-[17px]">VandLabs Studio, VandLabs Intelligence</dd>
          </div>
          <div>
            <dt className="label">Based in</dt>
            <dd className="mt-3 text-[17px]">{site.location}</dd>
          </div>
          <div>
            <dt className="label">Contact</dt>
            <dd className="mt-3 text-[17px]">
              <a href={`mailto:${site.email}`} className="link-underline">
                {site.email}
              </a>
            </dd>
          </div>
        </dl>
      </section>
      <FinalCta />
    </>
  );
}
