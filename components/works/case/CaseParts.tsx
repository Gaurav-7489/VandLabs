import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getService, testimonials, type Work } from "@/lib/content";
import { Item, Reveal, SplitHeading, Stagger } from "@/components/motion";
import { PaperWaves } from "@/components/works/PaperWaves";
import styles from "./CaseParts.module.css";

/** The brief in the project's own words: what stood in the way, what was done, and the plain facts. */
export function Paperwork({ w }: { w: Work }) {
  const caps = w.serviceSlugs.map(getService).filter((s) => !!s);
  const facts: [string, ReactNode][] = [
    ["Client", w.client],
    ["Industry", w.industry],
    ["Year", w.year ?? "In progress"],
    ["What we did", w.services.join(", ")],
    ["Built with", w.technologies.join(", ")],
    ["Outcome", w.outcomes.length ? w.outcomes.join(" ") : "Measured results will be added once they are confirmed with the client."],
  ];
  return (
    <section data-scene="ribbon" data-ambient="0.3" aria-labelledby="brief-title" className="py-28 md:py-44">
      <div className="container-x">
        <h2 id="brief-title" className="sr-only">The brief</h2>
        <p data-words className="max-w-[34ch] text-[clamp(1.625rem,1.1rem+2.1vw,3.375rem)] font-[520] leading-[1.12] tracking-[-0.04em]">
          {w.summary.split(" ").map((word, i) => <span key={i} data-w>{i ? " " : ""}{word}</span>)}
        </p>
        <div className="mt-24 grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-16 md:mt-36 lg:grid-cols-2">
          {([["What stood in the way", w.challenge], ["What we did about it", w.solution]] as const).map(([title, text], i) => (
            <div key={title} className={i ? "lg:pt-28" : ""}>
              <SplitHeading as="h3" className="t-h2" text={title} />
              {text.map((p, k) => (
                <Reveal as="p" key={p} delay={k * 0.06} className={`mt-6 leading-[1.5] ${k ? "text-[18px] text-mute" : "t-lead"}`}>{p}</Reveal>
              ))}
            </div>
          ))}
        </div>
        <Stagger as="div" gap={0.07} className="mt-24 grid gap-x-10 gap-y-9 sm:grid-cols-2 md:mt-32 lg:grid-cols-3">
          {facts.map(([k, v]) => (
            <Item key={k} y={24}>
              <h3 className="text-[17px] font-semibold tracking-[-0.015em]">{k}</h3>
              <p className="mt-1.5 max-w-[34ch] text-[17px] leading-[1.45] text-mute">{v}</p>
            </Item>
          ))}
        </Stagger>
        <p className="mt-14 flex flex-wrap gap-x-8 gap-y-3">
          {caps.map((c) => (
            <Link key={c.slug} href={`/services/${c.slug}`} className="text-link">
              {c.title} <span className="arrow" aria-hidden>↗</span>
            </Link>
          ))}
        </p>
      </div>
    </section>
  );
}

/** The client's words on satin, brought up to full strength as they are read. */
export function Voice({ client }: { client: string }) {
  const q = testimonials.find((t) => t.company === client);
  if (!q) return null;
  return (
    <PaperWaves>
    <section data-ambient="0" aria-label="In the client’s words" className="flex min-h-[82svh] items-center py-28 md:min-h-[112svh] md:py-48">
      <figure className="container-x">
        <blockquote data-words className="hang max-w-[24ch] text-[clamp(1.875rem,1.1rem+3.4vw,5rem)] font-[540] leading-[1.04] tracking-[-0.045em]">
          <span className="text-accent">“</span>
          {q.quote.split(" ").map((w, k) => <span key={k} data-w>{k ? " " : ""}{w}</span>)}
          <span className="text-accent">”</span>
        </blockquote>
        <figcaption className="mt-10 text-[17px]">
          <span className="font-semibold">{q.name}</span>
          <span className="text-mute">, {q.role}, {q.company}</span>
        </figcaption>
      </figure>
    </section>
    </PaperWaves>
  );
}

/** Pictures of how the brand could look out in the world. They slide past, and say what they are. */
export function Imagined({ w, pick }: { w: Work; pick: number[] }) {
  const all = w.cover ? [w.cover, ...w.gallery] : w.gallery;
  return (
    <section data-ambient="0.2" aria-labelledby="imagined-title" className="overflow-hidden py-24 md:py-36">
      <div className="container-x flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <SplitHeading as="h2" id="imagined-title" className="t-section max-w-[12ch]" text="How it could look out there." />
        <Reveal as="p" className="max-w-[36ch] pb-2 text-[17px] leading-[1.45] text-mute">Visualisations we made while working on the brand. None of them is a photograph of a real installation.</Reveal>
      </div>
      <div data-drift="-34" className={styles.strip}>
        {pick.map((n, i) => {
          const g = all[n];
          return g ? <Image key={g.src} src={g.src} alt={`Visualisation: ${g.alt}`} width={g.width} height={g.height} sizes="(min-width: 900px) 46vw, 80vw" loading="lazy" data-low={i % 2 ? "" : undefined} /> : null;
        })}
      </div>
    </section>
  );
}
