import { clients, testimonials, works } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/**
 * Chapter 08: only named clients and attributed quotes from the existing site.
 * No client logo files are available, so clients are set as typographic wordmarks.
 */
export function Testimonials() {
  const sector = (c: string) => works.find((w) => w.client === c)?.industry ?? "";
  return (
    <section aria-labelledby="clients-title" className="py-24 md:py-40 lg:py-48">
      <div className="container-x">
        <SectionHead
          index="08"
          label="Clients"
          id="clients-title"
          title="Built together."
          sub="Grown together."
          aside="The strongest work comes from close collaboration and a genuine understanding of the people behind every business."
        >
          Long-term collaborations with the teams we build for.
        </SectionHead>

        <ul className="mt-16 grid border-l border-t border-line sm:grid-cols-3 md:mt-28" aria-label="Clients">
          {clients.map((c, i) => (
            <li
              key={c}
              className="group cross relative flex min-h-[11rem] flex-col justify-between border-b border-r border-line p-4 md:min-h-[14rem] md:p-5"
              data-spot
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
            >
              <span className="flex justify-between">
                <span className="font-mono text-[13px] text-accent">{i + 1}.0</span>
                {sector(c) ? <span className="label text-right">{sector(c)}</span> : null}
              </span>
              <span className="text-center text-[clamp(1.6rem,2.6vw,2.4rem)] font-semibold uppercase leading-[0.95] tracking-[-0.05em] text-soft transition-colors duration-500 group-hover:text-fg">
                {c}
              </span>
              <span aria-hidden />
              <span className="gline" aria-hidden />
            </li>
          ))}
        </ul>

        <div className="mt-16 grid gap-y-14 md:mt-24 lg:grid-cols-2 lg:gap-x-6">
          {testimonials.map((t, i) => (
            <figure
              key={t.name}
              className={`relative flex flex-col gap-10 border-t border-fg pt-6 ${i === 1 ? "lg:mt-28" : ""}`}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}
            >
              <span className="font-mono text-[13px] text-accent" aria-hidden>
                [ {String(i + 1).padStart(2, "0")} ]
              </span>
              <blockquote className="text-[clamp(1.35rem,2.1vw,1.9rem)] font-medium leading-[1.25] tracking-[-0.03em]">
                <span className="text-accent">“</span>
                {t.quote}
                <span className="text-accent">”</span>
              </blockquote>
              <figcaption className="flex items-end justify-between gap-4 border-t border-line pt-4">
                <span>
                  <span className="block text-[15px] font-medium">{t.name}</span>
                  <span className="label mt-1 block">
                    {t.role}, {t.company}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
