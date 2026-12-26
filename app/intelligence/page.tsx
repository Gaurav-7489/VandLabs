import Image from "next/image";
import Link from "next/link";
import { divisions } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { Contact } from "@/components/home/Contact";
import { Guide } from "@/components/home/Guide";
import { Knots } from "@/components/divisions/Knots";
import { OneByOne } from "@/components/divisions/OneByOne";
import { OtherHalf } from "@/components/divisions/OtherHalf";
import { TreeScene } from "@/components/divisions/TreeScene";
import { Seen } from "@/components/services/parts/Proof";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata = pageMetadata({
  title: "VandLabs Intelligence",
  description:
    "Artificial intelligence, business intelligence, intelligent automation, data infrastructure and connected enterprise systems: how businesses operate, understand data and automate decisions.",
  path: "/intelligence",
  ownImage: true,
});

export default function IntelligencePage() {
  const d = divisions.intelligence;
  return (
    <>
      <TreeScene
        picture={
          <>
            <Image src="/images/divisions/intelligence-tree.webp" alt="" width={1448} height={1086} className="by-night" />
            <Image src="/images/divisions/intelligence-tree-day.webp" alt="" width={1448} height={1086} className="by-day" />
          </>
        }
      >
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem]">
          <Breadcrumbs items={[{ label: "Intelligence", href: "/intelligence" }]} />
        </div>
        <div className="container-x pb-[clamp(1.5rem,6svh,4rem)]">
          <h1 id="page-title" className="t-hero hero-in"><span className="sr-only">VandLabs </span>Intelligence</h1>
          <p className="t-lead hero-in mt-5 max-w-[30ch]" style={{ ["--i" as string]: 1 }}>{d.line}</p>
          <div className="btn-row hero-in mt-7" style={{ ["--i" as string]: 2 }}>
            <Link href="/contact" className="btn btn-primary">Start a project</Link>
          </div>
        </div>
      </TreeScene>
      <Knots />
      <OneByOne />
      <Seen
        title="Three products we build with it"
        products={[
          ["automotive-intelligence", "Stock, enquiries and money of a dealership in one program."],
          ["organizational-intelligence", "Four findings, each with the rows it was made from."],
          ["sales-buddy", "Holds a sales call, says that it is an AI, and leaves the message for a person to send."],
        ]}
      />
      <OtherHalf to="studio" />
      <Guide stops={[{ at: "#knots", name: "what we untie" }, { at: "#services", name: "the two services" }, { at: "[aria-labelledby=projects]", name: "our products" }, { at: "[aria-labelledby=cta-title]", name: "contact" }]} />
      <Contact />
    </>
  );
}
