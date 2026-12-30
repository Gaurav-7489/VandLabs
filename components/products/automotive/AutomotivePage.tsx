import Link from "next/link";
import { automotive as p, carDarkRooms, carPlanned, carRooms, carStory } from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Guide } from "@/components/home/Guide";
import { Contact as FinalCta } from "@/components/home/Contact";
import { NextProduct } from "@/components/products/NextProduct";
import { Ageing, Building, Drive } from "@/components/products/Scenes";
import styles from "./Drive.module.css";

const STOPS = [
  { at: "#ageing", name: "slow sellers" },
  { at: "#rooms", name: "the building" },
  { at: "[aria-labelledby=next-title]", name: "the next product" },
  { at: "[aria-labelledby=cta-title]", name: "contact" },
];

export function AutomotivePage() {
  return (
    <>
      <Drive
        stops={carStory}
        head={
          <div className="container-x">
            <Breadcrumbs items={[{ label: "Products", href: "/products" }, { label: p.short, href: `/products/${p.slug}` }]} />
            <h1 id="product-title" className={`hero-in ${styles.title}`}>
              Automotive <span>Intelligence</span>
            </h1>
          </div>
        }
        foot={
          <div className="container-x flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pb-5 pt-4 md:pb-9 md:pt-6">
            <p className="t-lead hero-in max-w-[40ch]" style={{ ["--i" as string]: 1 }}>
              The software a used-car dealership runs on. Scroll, and follow one car from the gate to the handover.
            </p>
            <div className="btn-row hero-in" style={{ ["--i" as string]: 2 }}>
              <Link href={`/contact?service=${p.slug}`} className="btn btn-primary">
                Talk to us about it
              </Link>
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost max-sm:hidden">
                Open the live app
              </a>
            </div>
          </div>
        }
      />
      <Ageing />
      <Building rooms={carRooms} dark={carDarkRooms} planned={carPlanned} url={p.url} />
      <NextProduct after={p.slug} />
      <Guide stops={STOPS} />
      <FinalCta about={`service=${p.slug}`} />
    </>
  );
}
