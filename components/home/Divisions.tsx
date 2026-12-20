import Image from "next/image";
import Link from "next/link";
import { divisions } from "@/lib/content";
import { Item, Reveal, SplitHeading, Stagger } from "@/components/motion";

const PANELS = [
  {
    key: "studio" as const,
    image: { src: "/images/disciplines/branding-a.webp", alt: "Studio render: a brand system laid out as printed and digital pieces under warm light" },
    cta: "Explore Studio",
  },
  {
    key: "intelligence" as const,
    image: { src: "/images/disciplines/ai-a.webp", alt: "Intelligence render: a lattice of connected nodes under cool blue light" },
    cta: "Explore Intelligence",
  },
];

/**
 * Screen 3. Two environments, one practice. Studio is lit violet and warm, Intelligence blue and
 * cyan; a bridge of moving points joins them, because most projects use both.
 */
export function Divisions() {
  return (
    <section data-theme="night" aria-labelledby="divisions-title" className="py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal as="p" y={12} className="t-eyebrow">Two divisions, one team</Reveal>
            <SplitHeading as="h2" id="divisions-title" className="t-section mt-4" text="Design meets intelligence." />
          </div>
          <Reveal as="p" delay={0.12} className="t-lead text-mute lg:col-span-5 lg:col-start-8 lg:self-end">
            Studio shapes how a business is seen and used. Intelligence improves how it runs. Most projects need both, so both sit in the same team.
          </Reveal>
        </div>

        <Stagger gap={0.14} className="relative mt-12 grid gap-4 md:mt-16 lg:grid-cols-2 lg:gap-0">
          {PANELS.map((p, i) => {
            const d = divisions[p.key];
            return (
              <Item
                as="article"
                y={40}
                key={p.key}
                data-tone={p.key}
                data-spot=""
                className={`division-panel group relative flex flex-col overflow-hidden border border-line bg-ink-2 ${i ? "lg:border-l-0" : ""}`}
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={p.image.src}
                    alt={p.image.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-ink-2),transparent_55%)]" aria-hidden />
                </div>
                <div className="flex flex-1 flex-col gap-6 p-6 md:p-10">
                  <div>
                    <h3 className="t-h2">{d.name}</h3>
                    <p className="t-body mt-3 max-w-[46ch] text-mute">{d.line}</p>
                  </div>
                  <ul className="flex flex-wrap gap-2" aria-label={`${d.name} disciplines`}>
                    {d.disciplines.map((x) => (
                      <li key={x} className="inline-flex h-8 items-center border border-line-2 px-3 text-[14px]">
                        {x}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/${p.key}`} className="btn btn-ghost mt-auto self-start">
                    {p.cta}
                  </Link>
                </div>
              </Item>
            );
          })}
          {/* the bridge: points flowing between the two environments */}
          <div className="division-bridge pointer-events-none absolute left-1/2 top-[28%] hidden h-px w-40 -translate-x-1/2 lg:block" aria-hidden>
            <span />
            <span />
            <span />
          </div>
        </Stagger>
      </div>
    </section>
  );
}
