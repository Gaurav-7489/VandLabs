import { methodology as steps } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Split } from "@/components/ui/Split";
import { ProcessSchematic } from "@/components/ui/Schematics";

/** How an engagement runs: four stages, each a drawing that grows from scattered points to a repeated system. */
export function Process() {
  return (
    <section data-theme="bone" aria-labelledby="process-title" className="py-14 md:py-24">
      <div className="container-x">
        <Eyebrow index="03" label="How we work" />
        <h2 id="process-title" className="display mt-10 text-[clamp(2.75rem,7vw,7rem)] leading-[0.9] tracking-[-0.06em] md:mt-14" data-reveal="split">
          <Split>Four steps.</Split>
        </h2>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 md:mt-12 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.index} className="group" data-reveal style={{ ["--reveal-delay" as string]: `${i * 110}ms` }}>
              <div className="stage aspect-square">
                <ProcessSchematic step={i} className="absolute inset-0 m-auto h-[78%] w-[78%] transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-110" />
                <span className="fig absolute left-3 top-3 text-[#a09d96]">{s.index}</span>
              </div>
              {/* progress bar: one segment lit per stage */}
              <div className="mt-4 grid grid-cols-4 gap-1" aria-hidden>
                {steps.map((_, j) => (
                  <span key={j} className={`h-[3px] ${j <= i ? "bg-accent" : "bg-line-2"}`} />
                ))}
              </div>
              <h3 className="mt-5 text-[clamp(1.75rem,2.6vw,2.5rem)] font-semibold leading-none tracking-[-0.05em]">{s.title}</h3>
              <p className="label mt-2">{s.state}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
