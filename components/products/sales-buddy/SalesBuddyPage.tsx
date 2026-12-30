import Link from "next/link";
import { callAfter, callBrochure, callHard, callLearned, callRooms, callStand, callStory, salesBuddy as p } from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Guide } from "@/components/home/Guide";
import { Contact as FinalCta } from "@/components/home/Contact";
import { NextProduct } from "@/components/products/NextProduct";
import { Stand } from "@/components/products/Stand";
import { CallScene, Dial } from "@/components/products/Scenes";
import styles from "./CallScene.module.css";

const STOPS = [
  { at: "#send", name: "what happens next" },
  { at: "#hard", name: "hard questions" },
  { at: "#talk", name: "your own call" },
  { at: "#dial", name: "the screens" },
  { at: "[aria-labelledby=stand-title]", name: "where it stands" },
  { at: "[aria-labelledby=next-title]", name: "the next product" },
  { at: "[aria-labelledby=cta-title]", name: "contact" },
];

export function SalesBuddyPage() {
  return (
    <>
      <CallScene call={{ story: callStory, brochure: callBrochure, learned: callLearned, after: callAfter, hard: callHard }}>
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem] [@media(max-height:479px)]:pt-[4.1rem]">
          <Breadcrumbs items={[{ label: "Products", href: "/products" }, { label: p.short, href: `/products/${p.slug}` }]} />
          <h1 id="product-title" className={`hero-in ${styles.title}`}>Sales Buddy</h1>
          <p className="t-lead hero-in mt-4 max-w-[34ch] md:mt-7" style={{ ["--i" as string]: 1 }}>
            An AI caller called Aria. She reads a company’s brochure, talks to a customer and books the meeting. Scroll, and follow one call.
          </p>
          <div className="btn-row hero-in mt-5 md:mt-7" style={{ ["--i" as string]: 2 }}>
            <Link href={`/contact?service=${p.slug}`} className="btn btn-primary">Talk to us about it</Link>
          </div>
        </div>
      </CallScene>
      <Dial rooms={callRooms} />
      <Stand rows={callStand} />
      <NextProduct after={p.slug} />
      <Guide stops={STOPS} />
      <FinalCta about={`service=${p.slug}`} />
    </>
  );
}
