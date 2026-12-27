import { testimonials, works, type Work } from "@/lib/content";
import { SplitHeading } from "@/components/motion";
import { Slides, type Slide } from "./Slides";

const picture = (w: Work, name: string) => [w.cover, ...w.gallery].find((p) => p?.src.endsWith(`/${name}.webp`)) ?? w.cover;

/** What stands on a slide: a sentence of the client's own words, or what was made for them. `loud` is how many words are said louder. */
const PLAN: { client: string; says: number | "made"; loud: number; picture: string; at?: string }[] = [
  { client: "Bhoomi Builders", says: 0, loud: 6, picture: "bhoomi-cover", at: "52% 50%" },
  { client: "SimplYes", says: 0, loud: 5, picture: "simplyes-cover", at: "38% 50%" },
  { client: "Bhoomi Builders", says: "made", loud: 3, picture: "bhoomi-2", at: "46% 50%" },
  { client: "SimplYes", says: "made", loud: 3, picture: "simplyes-2", at: "50% 40%" },
  { client: "Bhoomi Builders", says: 1, loud: 5, picture: "bhoomi-3", at: "56% 50%" },
  { client: "SimplYes", says: 1, loud: 5, picture: "simplyes-3", at: "66% 50%" },
];

/** The clients, as cards that hang together: their own sentences and what was made for them, beside pictures of the work. */
export function ClientSlides() {
  const slides = PLAN.flatMap((p): Slide[] => {
    const work = works.find((w) => w.client === p.client && w.published), said = testimonials.find((t) => t.company === p.client);
    const shown = work && picture(work, p.picture);
    if (!work || !said || !shown) return [];
    const made = p.says === "made", text = made ? (work.brief?.delivered ?? work.summary) : said.quote.split(/(?<=\.)\s+/)[p.says as number];
    if (!text) return [];
    const words = text.split(" ");
    return [{
      client: p.client,
      quote: !made,
      loud: words.slice(0, p.loud).join(" "),
      rest: words.slice(p.loud).join(" "),
      name: made ? "What we made" : said.name,
      role: made ? work.services.join(", ") : `${said.role}, ${said.company}`,
      href: `/works/${work.slug}`,
      picture: { src: shown.src, alt: shown.alt, at: p.at },
    }];
  });
  if (slides.length < 5) return null;
  return (
    <section data-tone="paper" data-scene="wave" data-ambient="0.3" aria-labelledby="clients-title" className="relative overflow-hidden py-24 md:py-32">
      <div className="container-x">
        <SplitHeading as="h2" id="clients-title" className="t-section max-w-[18ch]" text="The people we built it for." />
      </div>
      <Slides slides={slides} />
    </section>
  );
}
