import { WordReveal } from "@/components/ui/WordReveal";

const tags = ["Strategy", "Visual branding", "Website design", "Engineering", "Artificial intelligence", "Automation", "Data"];

/** Chapter 02: what VandLabs is, in one sentence. */
export function About() {
  return (
    <section aria-labelledby="about-title" className="py-28 md:py-44">
      <div className="container-x flex flex-col items-center text-center">
        <h2 id="about-title" className="label">
          About VandLabs
        </h2>
        <WordReveal
          lead={6}
          className="mt-10 max-w-[26ch] text-[clamp(1.75rem,3.2vw,2.75rem)] font-normal leading-[1.18] tracking-[-0.035em] md:mt-12"
          text="Designing the invisible infrastructure — strategy, design, engineering and intelligence combined into systems that improve how organizations operate, decide and grow."
        />
        <ul className="mt-12 flex max-w-3xl flex-wrap justify-center gap-2.5" aria-label="Disciplines">
          {tags.map((t) => (
            <li key={t} className="pill">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
