import Link from "next/link";
import { works, type Work } from "@/lib/content";
import { BuildHouse } from "@/components/home/BuildHouse";
import { GatherPapers } from "@/components/home/GatherPapers";
import { Item, Reveal, SplitHeading, Stagger } from "@/components/motion";

function Brief({ w, className }: { w: Work; className: string }) {
  const b = w.brief;
  if (!b) return null;
  const rows: [string, string][] = [
    ["Problem", b.problem],
    ["What we did", b.delivered],
    ["Approach", b.approach],
    ["Outcome", w.outcomes[0] ?? "Results will be published once they are confirmed with the client."],
  ];
  return (
    <Stagger as="dl" gap={0.09} className={className}>
      {rows.map(([k, v]) => (
        <Item key={k} y={26}>
          <dt className="text-[17px] font-semibold tracking-[-0.015em]">{k}</dt>
          <dd className="mt-1 text-[17px] leading-[1.45] text-mute">{v}</dd>
        </Item>
      ))}
    </Stagger>
  );
}

/**
 * The last chapter before the handshake: two clients, each shown by what they do. Bhoomi Builders'
 * house is drawn and then built; the papers SimplYes deals with fall from all over the page into one pile.
 */
export function SelectedWork() {
  const [house, papers] = works.filter((w) => w.published);
  return (
    <section id="work" data-tone="paper" data-scene="ribbon" data-ambient="0.18" aria-labelledby="work-title" className="scroll-mt-16 pt-24 md:pt-40">
      <div className="container-x grid gap-x-6 gap-y-6 lg:grid-cols-12">
        <SplitHeading as="h2" id="work-title" className="t-section lg:col-span-9" text="Work for businesses that needed more than a website." />
        <Link href="/works" className="text-link self-end justify-self-start lg:col-span-3 lg:justify-self-end">
          All work <span className="arrow" aria-hidden>↗</span>
        </Link>
      </div>

      {house ? (
        <article className="mt-10 md:mt-16">
          <BuildHouse>
            <div className="container-x flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
              <h3 className="t-display">
                <Link href={`/works/${house.slug}`} className="link-underline">
                  {house.client}
                </Link>
              </h3>
              <div className="max-w-[40ch] pb-2">
                <p className="text-[17px] leading-[1.45]">
                  Builders and architects. Their homepage opens on this house, the client’s own rendering. Scroll, and it gets built.
                </p>
                <Link href={`/works/${house.slug}`} className="text-link mt-3">
                  Read the case study <span className="arrow" aria-hidden>↗</span>
                </Link>
              </div>
            </div>
          </BuildHouse>
          <Brief w={house} className="container-x grid gap-x-10 gap-y-7 pt-10 sm:grid-cols-2 lg:grid-cols-4" />
        </article>
      ) : null}

      {papers ? (
        <article className="relative mt-24 pb-24 [overflow-x:clip] md:mt-40 md:pb-32">
          <GatherPapers />
          <div className="container-x relative pt-[min(74svh,118vw)] lg:grid lg:min-h-[112svh] lg:grid-cols-12 lg:items-center lg:pt-0">
            <div className="lg:col-span-5">
              <h3 className="t-display">
                <Link href={`/works/${papers.slug}`} className="link-underline">
                  {papers.client}
                </Link>
              </h3>
              <Reveal as="p" className="mt-5 max-w-[34ch] text-[17px] leading-[1.45] lg:mt-7">
                Passports, visas and declarations are a lot of paper. Their site puts it in order.
              </Reveal>
              <Link href={`/works/${papers.slug}`} className="text-link mt-3">
                Read the case study <span className="arrow" aria-hidden>↗</span>
              </Link>
              <Brief w={papers} className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:mt-14" />
            </div>
          </div>
        </article>
      ) : null}
    </section>
  );
}
