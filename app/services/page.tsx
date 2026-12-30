import Link from "next/link";
import { services } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { Contact } from "@/components/home/Contact";
import { Guide } from "@/components/home/Guide";
import { Five } from "@/components/services/overview/Five";
import { ShopScene } from "@/components/services/overview/ShopScene";
import { Wrong } from "@/components/services/overview/Wrong";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata = pageMetadata({
  title: "AI, Software & Digital Design Services",
  description:
    "Brand identity, website design and development, custom software, AI engineering and automation, and data and business intelligence, from one team.",
  path: "/services",
  ownImage: true,
});

export default function ServicesPage() {
  return (
    <>
      <ShopScene names={Object.fromEntries(services.map((s) => [s.slug, s.short]))}>
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem]">
          <Breadcrumbs items={[{ label: "Services", href: "/services" }]} />
        </div>
        <div className="container-x pb-[clamp(1.5rem,6svh,4rem)]">
          <h1 id="page-title" className="t-hero hero-in max-w-[8ch]">Five services, one team.</h1>
          <p className="t-lead hero-in mt-5 max-w-[34ch]" style={{ ["--i" as string]: 1 }}>We start with the problem the business has, then combine the services needed to solve it.</p>
          <div className="btn-row hero-in mt-7" style={{ ["--i" as string]: 2 }}>
            <Link href="/contact" className="btn btn-primary">Start a project</Link>
          </div>
        </div>
      </ShopScene>
      <Wrong services={services.map(({ slug, short, proposition, problems }) => ({ slug, short, proposition, problems }))} />
      <Five />
      <Guide stops={[{ at: "#wrong", name: "what goes wrong" }, { at: "#five", name: "all five services" }, { at: "[aria-labelledby=cta-title]", name: "contact" }]} />
      <Contact />
    </>
  );
}
