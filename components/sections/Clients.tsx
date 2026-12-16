import { clients, testimonials } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Marquee } from "@/components/ui/Marquee";

/** Client names as a moving band, then the two attributed quotes. */
export function Clients() {
  return (
    <section data-theme="cobalt" aria-labelledby="clients-title" className="overflow-hidden py-24 md:py-36">
      <div className="container-x">
        <Eyebrow index="04" label="Clients" />
        <h2 id="clients-title" className="sr-only">
          Clients: {clients.join(", ")}
        </h2>
      </div>

      <Marquee
        className="mt-10 text-[clamp(3.5rem,11vw,10rem)] font-semibold uppercase leading-[0.95] tracking-[-0.055em] md:mt-14"
        items={clients}
        speed={0.7}
      />

      <div className="container-x mt-16 grid gap-y-12 md:mt-24 lg:grid-cols-2 lg:gap-x-5">
        {testimonials.map((t, i) => (
          <figure key={t.name} className={`border-t border-fg pt-6 ${i === 1 ? "lg:mt-24" : ""}`} data-reveal style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}>
            <blockquote className="text-[clamp(1.3rem,2vw,1.8rem)] font-medium leading-[1.25] tracking-[-0.03em]">“{t.quote}”</blockquote>
            <figcaption className="mt-8 flex items-baseline justify-between gap-4">
              <span className="text-[15px] font-medium">{t.name}</span>
              <span className="label">
                {t.role}, {t.company}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
