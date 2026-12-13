import { pillars, principles, testimonials } from "@/lib/content";

export function Principles() {
  return (
    <section aria-label="What we believe" className="relative overflow-hidden py-16 md:py-24">
      <div className="marquee" style={{ ["--marquee-speed" as string]: "70s" }}>
        {[0, 1].map((k) => (
          <ul key={k} className="marquee-track" aria-hidden={k === 1 || undefined}>
            {principles.map((p) => (
              <li key={p} className="flex items-center gap-12 whitespace-nowrap text-[clamp(2.4rem,5.5vw,5.5rem)] font-medium tracking-[-0.045em]">
                {p}
                <svg viewBox="0 0 24 24" className="size-[0.45em] shrink-0 text-accent" aria-hidden>
                  <path fill="currentColor" d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
                </svg>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div className="container-x mt-20 grid gap-4 md:mt-28 md:grid-cols-3">
        {pillars.map((p, i) => (
          <div key={p.title} className="panel p-8 md:p-10" data-reveal data-spot style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}>
            <span className="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-10 text-[clamp(1.5rem,2vw,1.9rem)] font-medium tracking-[-0.03em]">{p.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-mute">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section data-scene="core brand alpha=0.45 scale=1.4" aria-labelledby="t-title" className="relative py-28 md:py-40">
      <div className="container-x">
        <p className="dot-label mb-6" data-reveal>
          Client voices
        </p>
        <h2 id="t-title" className="sr-only">
          What clients say
        </h2>
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-10">
          {testimonials.map((t, i) => (
            <figure key={t.name} className={i ? "lg:mt-40" : ""} data-reveal>
              <svg viewBox="0 0 32 24" className="h-7 w-auto text-accent" aria-hidden>
                <path fill="currentColor" d="M0 24V14C0 6 4 1 12 0l1 4c-4 1-6 4-6 8h6v12zm18 0V14c0-8 4-13 12-14l1 4c-4 1-6 4-6 8h6v12z" />
              </svg>
              <blockquote className="mt-8 text-[clamp(1.4rem,2.2vw,2.1rem)] font-medium leading-[1.25] tracking-[-0.025em]">“{t.quote}”</blockquote>
              <figcaption className="mt-8 flex items-center gap-4 border-t border-line pt-6">
                <span className="flex size-11 items-center justify-center rounded-full border border-line-2 font-mono text-[13px]" aria-hidden>
                  {t.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <span>
                  <span className="block text-[16px]">{t.name}</span>
                  <span className="label">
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
