import { clients, testimonials, works } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Chapter 08: only named clients and attributed quotes from the existing site. */
export function Testimonials() {
  const sector = (c: string) => works.find((w) => w.client === c)?.industry ?? "";
  return (
    <section aria-labelledby="clients-title" className="py-24 md:py-36">
      <div className="container-x">
        <SectionHead
          label="Clients"
          id="clients-title"
          title="Built together."
          sub="Grown together."
          aside="The strongest work comes from close collaboration and a genuine understanding of the people behind every business."
        >
          Long-term collaborations with the teams we build for.
        </SectionHead>

        <ul className="mt-16 grid border-l border-t border-line sm:grid-cols-3 md:mt-20" aria-label="Clients">
          {clients.map((c, i) => (
            <li key={c} className="group tick cross relative flex min-h-[12.5rem] flex-col border-b border-r border-line p-5 md:p-6" data-spot data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <span className="font-mono text-[13px] text-accent">{i + 1}.0</span>
              <span className="mt-auto pt-12 text-[clamp(1.5rem,2.2vw,2rem)] leading-[1.1] tracking-[-0.035em]">{c}</span>
              {sector(c) ? <span className="label mt-2">{sector(c)}</span> : null}
              <span className="gline" aria-hidden />
            </li>
          ))}
        </ul>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {testimonials.map((t, i) => (
            <figure
              key={t.name}
              className="group relative flex flex-col justify-between gap-12 bg-ink-2 p-6 md:p-8"
              data-spot
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}
            >
              <blockquote className="text-[clamp(1.15rem,1.5vw,1.35rem)] leading-[1.5] tracking-[-0.015em]">“{t.quote}”</blockquote>
              <figcaption className="flex items-end justify-between gap-4 border-t border-line pt-5">
                <span>
                  <span className="block text-[15px] font-medium">{t.name}</span>
                  <span className="label mt-1 block">
                    {t.role}, {t.company}
                  </span>
                </span>
                <span className="font-mono text-[13px] text-accent" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </figcaption>
              <span className="gline" aria-hidden />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
