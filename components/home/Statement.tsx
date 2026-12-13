import { WordReveal } from "@/components/ui/WordReveal";
import { clients } from "@/lib/content";

export function Statement() {
  const row = [...clients, ...clients, ...clients];
  return (
    <section data-scene="core brand x=-3.6 alpha=0.75" aria-labelledby="about-title" className="relative py-28 md:py-44">
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4 lg:col-start-1">
          <h2 id="about-title" className="dot-label" data-reveal>
            Who we are
          </h2>
        </div>
        <div className="lg:col-span-8">
          <WordReveal
            lead={3}
            className="text-[clamp(1.75rem,3.6vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.035em]"
            text="We are not simply a website agency. VandLabs understands how a business works, finds where it is held back, and engineers the digital systems that help it grow."
          />
          <div className="mt-14 grid gap-8 border-t border-line pt-8 sm:grid-cols-3" data-reveal>
            {[
              ["Two products", "Studio and Automotive Intelligence, built on one shared approach."],
              ["One team", "Strategy, design, engineering and AI working on the same system."],
              ["Built to last", "Every solution is designed to evolve as your business does."],
            ].map(([t, b]) => (
              <div key={t}>
                <p className="text-[17px] font-medium tracking-[-0.01em]">{t}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-24 md:mt-36" aria-label="Clients">
        <p className="label container-x mb-6">Trusted by growing businesses</p>
        <div className="marquee border-y border-line py-7" style={{ ["--marquee-speed" as string]: "36s" }}>
          {[0, 1].map((k) => (
            <ul key={k} className="marquee-track" aria-hidden={k === 1 || undefined}>
              {row.map((c, i) => (
                <li key={`${c}-${i}`} className="flex items-center gap-12 whitespace-nowrap text-[clamp(1.4rem,2.6vw,2.4rem)] font-medium tracking-[-0.03em] text-soft">
                  {c}
                  <span className="size-1.5 rounded-full bg-accent" aria-hidden />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
