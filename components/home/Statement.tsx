import { WordReveal } from "@/components/ui/WordReveal";
import { clients } from "@/lib/content";

export function Statement() {
  const row = [...clients, ...clients, ...clients];
  return (
    <section data-scene="core brand x=-5 scale=0.8 alpha=0.45 my=5 ms=0.45" aria-labelledby="about-title" className="relative py-28 md:py-40">
      <div className="container-x grid gap-8 lg:grid-cols-12">
        <h2 id="about-title" className="eyebrow lg:col-span-4" data-reveal>
          About VandLabs
        </h2>
        <WordReveal
          lead={4}
          className="text-[clamp(1.7rem,3.4vw,3.4rem)] font-medium leading-[1.15] tracking-[-0.03em] lg:col-span-8"
          text="We learn how your business works, find what is holding it back, and build the digital systems that move it forward."
        />
      </div>

      <div className="mt-24 md:mt-32">
        <p className="container-x mb-6 text-[14px] font-medium text-mute">Businesses we have worked with</p>
        <div className="marquee border-y border-line py-7" style={{ ["--marquee-speed" as string]: "36s" }}>
          {[0, 1].map((k) => (
            <ul key={k} className="marquee-track" aria-hidden={k === 1 || undefined}>
              {row.map((c, i) => (
                <li key={`${c}-${i}`} className="flex items-center gap-12 whitespace-nowrap text-[clamp(1.3rem,2.4vw,2.2rem)] font-semibold tracking-[-0.03em] text-soft">
                  {c}
                  <span className="size-1.5 rounded-full bg-line-2" aria-hidden />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
