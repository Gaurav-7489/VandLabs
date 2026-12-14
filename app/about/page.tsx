import { manifesto, principles, pillars, site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { IconTile } from "@/components/ui/Icons";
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
        intro="We learn how a business works, find what holds it back, and build the digital systems that move it forward."
        scene="core brand x=3.8 alpha=0.7 my=5 ms=0.45"
      />

      {/* How we work: five steps on a line */}
      <section data-scene="terrain brand alpha=0.45" aria-labelledby="approach-title" className="relative py-20 md:py-28">
        <div className="container-x">
          <p className="eyebrow mb-6">Our approach</p>
          <h2 id="approach-title" className="t-h2 mb-14">
            Five steps, every project
          </h2>
          <ol className="relative grid gap-10 md:grid-cols-5 md:gap-6">
            <span className="absolute left-[1.375rem] top-0 h-full w-px bg-line md:left-0 md:top-[1.375rem] md:h-px md:w-full" aria-hidden />
            {manifesto.map((m, i) => (
              <li key={m.title} className="relative flex gap-5 md:flex-col">
                <span className="relative self-start bg-ink">
                  <IconTile name={m.title} />
                </span>
                <span>
                  <span className="font-mono text-[13px] text-dim">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-1 text-[22px] font-semibold tracking-[-0.02em]">{m.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-mute">{m.short}</p>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section data-scene="cloud brand alpha=0.3" aria-labelledby="pillars" className="relative py-20 md:py-28">
        <div className="container-x">
          <p className="eyebrow mb-6">Our principles</p>
          <h2 id="pillars" className="t-h2 mb-14">
            What guides the work
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {pillars.map((p) => (
              <div key={p.title} className="panel p-8 md:p-10">
                <IconTile name={p.title} size="lg" />
                <h3 className="mt-8 text-[clamp(1.4rem,2vw,1.8rem)] font-semibold tracking-[-0.025em]">{p.title}</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-mute">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section data-scene="core brand x=-4.6 y=-2.2 scale=0.6 alpha=0.3 ms=0.4" aria-labelledby="believe" className="relative py-20 md:py-28">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow mb-6">What we believe</p>
            <h2 id="believe" className="t-h2">
              In our own words
            </h2>
          </div>
          <ul className="md:col-span-8">
            {principles.map((p) => (
              <li key={p} className="flex gap-5 border-t border-line py-7 text-[clamp(1.15rem,1.8vw,1.5rem)] leading-snug last:border-b">
                <span className="mt-3 h-px w-6 shrink-0 bg-accent" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Company details" className="container-x pb-10">
        <dl className="grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
          <div>
            <dt className="label">Products</dt>
            <dd className="mt-3 text-[17px]">VandLabs Studio, VandLabs Automotive Intelligence</dd>
          </div>
          <div>
            <dt className="label">Based in</dt>
            <dd className="mt-3 text-[17px]">{site.location}</dd>
          </div>
          <div>
            <dt className="label">Contact</dt>
            <dd className="mt-3 break-all text-[17px]">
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
