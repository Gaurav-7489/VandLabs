import { clients, testimonials } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Chapter 08: only named clients and attributed quotes from the existing site. */
export function Testimonials() {
  return (
    <section aria-labelledby="clients-title" className="relative border-t border-line bg-ink py-28 md:py-40">
      <div className="container-x">
        <SectionHead index="08" label="Clients" id="clients-title" title="Trusted by the teams we build with." />
        <ul className="mt-16 flex flex-wrap border-y border-line" aria-label="Clients">
          {clients.map((c, i) => (
            <li key={c} className={`flex-1 basis-full px-0 py-8 text-center text-[clamp(1.2rem,2vw,1.6rem)] font-medium tracking-tight text-fg/80 sm:basis-1/3 ${i > 0 ? "border-t border-line sm:border-l sm:border-t-0" : ""}`}>
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-20 grid gap-px bg-line md:grid-cols-2">
          {testimonials.map((t, i) => (
            <figure key={t.name} className="flex flex-col justify-between gap-12 bg-ink p-8 md:p-12" data-reveal style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}>
              <blockquote className="text-[clamp(1.15rem,1.6vw,1.4rem)] leading-relaxed text-fg/90">“{t.quote}”</blockquote>
              <figcaption className="flex items-center justify-between gap-4 border-t border-line pt-6">
                <span>
                  <span className="block text-[15px] text-fg">{t.name}</span>
                  <span className="label mt-1 block">
                    {t.role}, {t.company}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-dim" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
