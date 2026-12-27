import { oneLine, productRules, productStand } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Contact as FinalCta } from "@/components/home/Contact";
import { Guide, type Stop } from "@/components/home/Guide";
import { OneLine } from "@/components/products/overview/OneLine";
import { Rules } from "@/components/products/overview/Rules";
import { Stand } from "@/components/products/Stand";
import styles from "@/components/products/overview/OneLine.module.css";

export const metadata = pageMetadata({
  title: "Products",
  description: "Software VandLabs designs and builds itself: Automotive Intelligence for car dealers, Organizational Intelligence for companies with a lot to keep track of, and Sales Buddy, an AI caller.",
  path: "/products",
  ownImage: true,
});

const STOPS: Stop[] = [
  { at: "#rules", name: "the three rules" },
  { at: "[aria-labelledby=stand-title]", name: "where they stand" },
  { at: "[aria-labelledby=cta-title]", name: "contact" },
];

export default function ProductsPage() {
  const [first, ...rest] = oneLine.title.split(" ");
  return (
    <>
      <OneLine sheet={oneLine.row} things={oneLine.things}>
        <div className="container-x pt-24">
          <Breadcrumbs items={[{ label: "Products", href: "/products" }]} />
          <h1 id="products-title" className={`${styles.title} hero-in`}>{first} <span>{rest.join(" ")}</span></h1>
          <p className={`t-lead ${styles.lead} hero-in`} style={{ ["--i" as string]: 1 }}>{oneLine.lead}</p>
        </div>
      </OneLine>
      <Rules rules={productRules} />
      <Stand rows={productStand} title="Where each one stands today" />
      <Guide stops={STOPS} />
      <FinalCta />
    </>
  );
}
