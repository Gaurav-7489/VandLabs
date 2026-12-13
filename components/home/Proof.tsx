import { testimonials } from "@/lib/content";

export function Testimonials() {
  return (
    <section data-scene="core brand alpha=0.35 scale=1.4 ms=0.6" aria-labelledby="t-title" className="relative py-28 md:py-36">
      <div className="container-x">
        <p className="eyebrow mb-6" data-reveal>
          Testimonials
        </p>
        <h2 id="t-title" className="display mb-14 text-[clamp(2.4rem,5vw,4.8rem)]" data-reveal>
          What clients say
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {testimonials.map((t, i) => (
            <figure key={t.name} className="panel flex flex-col p-8 md:p-12" data-reveal style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}>
              <svg viewBox="0 0 32 24" className="h-6 w-auto self-start text-accent" aria-hidden>
                <path fill="currentColor" d="M0 24V14C0 6 4 1 12 0l1 4c-4 1-6 4-6 8h6v12zm18 0V14c0-8 4-13 12-14l1 4c-4 1-6 4-6 8h6v12z" />
              </svg>
              <blockquote className="mt-8 flex-1 text-[clamp(1.2rem,1.7vw,1.6rem)] font-medium leading-[1.4] tracking-[-0.015em]">{t.quote}</blockquote>
              <figcaption className="mt-10 flex items-center gap-4 border-t border-line pt-6">
                <span className="flex size-12 items-center justify-center rounded-full bg-accent/15 text-[14px] font-semibold text-accent" aria-hidden>
                  {t.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <span>
                  <span className="block text-[16px] font-medium">{t.name}</span>
                  <span className="text-[14px] text-mute">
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
