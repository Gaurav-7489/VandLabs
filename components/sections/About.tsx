import { WordReveal } from "@/components/ui/WordReveal";

const tags = ["Strategy", "Visual branding", "Website design", "Engineering", "Artificial intelligence", "Automation", "Data"];

/** Chapter 02: what VandLabs is, in one sentence, set as an editorial spread. */
export function About() {
  return (
    <section aria-labelledby="about-title" className="py-24 md:py-40 lg:py-48">
      <div className="container-x">
        <div className="grid gap-10 border-t border-line pt-6 lg:grid-cols-12 lg:gap-6">
          <div className="flex items-start justify-between lg:col-span-3 lg:flex-col lg:justify-start lg:gap-4">
            <h2 id="about-title" className="dot-label">
              About VandLabs
            </h2>
            <span className="label">[ 02 ]</span>
          </div>
          <div className="lg:col-span-9">
            <WordReveal
              lead={4}
              className="max-w-[24ch] text-[clamp(2rem,4.6vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.045em]"
              text="Designing the invisible infrastructure — strategy, design, engineering and intelligence combined into systems that improve how organizations operate, decide and grow."
            />
          </div>
        </div>

        <ul className="mt-16 grid grid-cols-2 border-t border-line sm:grid-cols-4 lg:mt-24 lg:grid-cols-7" aria-label="Disciplines">
          {tags.map((t, i) => (
            <li
              key={t}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
              className="row-fill flex min-h-[9rem] flex-col justify-between gap-8 border-b border-line py-6 pr-5 sm:border-r sm:pl-5 sm:first:pl-0 lg:border-b-0 lg:last:border-r-0"
            >
              <span className="label">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[15px] font-medium leading-tight tracking-[-0.02em]">{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
