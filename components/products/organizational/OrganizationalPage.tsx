import Link from "next/link";
import { organizationalIntelligence as p, orgStand } from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Guide } from "@/components/home/Guide";
import { Contact as FinalCta } from "@/components/home/Contact";
import { NextProduct } from "@/components/products/NextProduct";
import { Board } from "@/components/products/organizational/Board";
import { Decision } from "@/components/products/organizational/Decision";
import { SheetScene } from "@/components/products/organizational/SheetScene";
import { TryIt } from "@/components/products/organizational/TryIt";
import { Stand } from "@/components/products/Stand";
import styles from "./SheetScene.module.css";

const STOPS = [
  { at: "#decision", name: "the decision" },
  { at: "#try", name: "try it yourself" },
  { at: "#board", name: "the screens" },
  { at: "[aria-labelledby=next-title]", name: "the next product" },
  { at: "[aria-labelledby=cta-title]", name: "contact" },
];

export function OrganizationalPage() {
  return (
    <>
      <SheetScene>
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem] [@media(max-height:479px)]:pt-[4.1rem]">
          <Breadcrumbs items={[{ label: "Products", href: "/products" }, { label: p.short, href: `/products/${p.slug}` }]} />
          <h1 id="product-title" className={`hero-in ${styles.title}`}>
            Organizational <span>Intelligence</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mt-6 [@media(max-height:479px)]:mt-2 [@media(max-height:479px)]:flex-nowrap">
            <p className="t-lead hero-in max-w-[46ch]" style={{ ["--i" as string]: 1 }}>
              It reads the spreadsheets a company already keeps, and finds what is about to go wrong. Scroll, and follow one row.
            </p>
            <div className="btn-row hero-in" style={{ ["--i" as string]: 2 }}>
              <Link href={`/contact?service=${p.slug}`} className="btn btn-primary">
                Talk to us about it
              </Link>
            </div>
          </div>
        </div>
      </SheetScene>
      <Decision />
      <TryIt />
      <Board />
      <Stand rows={orgStand} />
      <NextProduct after={p.slug} />
      <Guide stops={STOPS} />
      <FinalCta />
    </>
  );
}
