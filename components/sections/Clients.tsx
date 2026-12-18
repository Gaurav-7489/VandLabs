import { clients, testimonials, works } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Split } from "@/components/ui/Split";

/** Clients and their words: the one light, quiet chapter. Verified quotes only, no ratings or photos. */
export function Clients() {
  const sector = (c: string) => works.find((w) => w.client === c)?.industry;
  return (
    <section data-theme="neutral" aria-labelledby="clients-title" className="py-14 md:py-24">
      <div className="container-x">
        <Eyebrow label="Clients" />
        <div className="mt-10 grid gap-10 md:mt-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <h2 id="clients-title" className="display max-w-[12ch] text-[clamp(2.4rem,4.6vw,4.5rem)] leading-[0.95] tracking-[-0.055em]" data-reveal="split">
              <Split>Built with the people behind the business.</Split>
            </h2>
            <ul className="mt-8 border-t border-line" aria-label="Clients">
              {clients.map((c) => (
                <li key={c} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                  <span className="text-[17px] font-medium tracking-[-0.02em]">{c}</span>
                  {sector(c) ? <span className="label text-right">{sector(c)}</span> : null}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-12 lg:col-span-7 lg:col-start-6">
            {testimonials.map((t, i) => (
              <figure key={t.name} data-reveal style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}>
                {/* hung quote marks: the opening mark sits in the margin, the text edge stays straight */}
                <blockquote className="hang text-[clamp(1.35rem,2.1vw,1.95rem)] font-medium leading-[1.3] tracking-[-0.03em]">
                  <span className="text-accent">“</span>
                  {t.quote}
                  <span className="text-accent">”</span>
                </blockquote>
                <figcaption className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-[15px] font-semibold">{t.name}</span>
                  <span className="text-[15px] text-mute">
                    {t.role}, {t.company}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
