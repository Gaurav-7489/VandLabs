import Image from "next/image";
import Link from "next/link";
import { divisions } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { Contact } from "@/components/home/Contact";
import { Guide } from "@/components/home/Guide";
import { Landings } from "@/components/divisions/Landings";
import { Letters } from "@/components/divisions/Letters";
import { OtherHalf } from "@/components/divisions/OtherHalf";
import { StudioScene } from "@/components/divisions/StudioScene";
import { Flight } from "@/components/paper/Flight";
import { Seen } from "@/components/services/parts/Proof";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata = pageMetadata({
  title: "VandLabs Studio",
  description:
    "Digital experiences, visual branding, website development, product design and software engineering: how businesses present themselves and interact with customers.",
  path: "/studio",
  ownImage: true,
});

export default function StudioPage() {
  const d = divisions.studio;
  return (
    <>
      <StudioScene
        picture={
          <>
            <Image src="/images/divisions/studio-plane.webp" alt="" width={1448} height={1086} className="by-night" />
            <Image src="/images/divisions/studio-plane-day.webp" alt="" width={1448} height={1086} className="by-day" />
          </>
        }
      >
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem]">
          <Breadcrumbs items={[{ label: "Studio", href: "/studio" }]} />
        </div>
        <div className="container-x pb-[clamp(1.5rem,6svh,4rem)]">
          <h1 id="page-title" className="t-hero hero-in"><span className="sr-only">VandLabs </span>Studio</h1>
          <p className="t-lead hero-in mt-5 max-w-[30ch]" style={{ ["--i" as string]: 1 }}>{d.line}</p>
          <div className="btn-row hero-in mt-7" style={{ ["--i" as string]: 2 }}>
            <Link href="/contact" className="btn btn-primary">Start a project</Link>
          </div>
        </div>
      </StudioScene>
      <Flight>
        <Landings />
        <Letters />
        <Seen title="Lately it landed here" works={["bhoomi-builders", "simplyes"]} />
        <OtherHalf to="intelligence" />
      </Flight>
      <Guide stops={[{ at: "#services", name: "what we make" }, { at: "#letters", name: "what we fix" }, { at: "[aria-labelledby=projects]", name: "recent projects" }, { at: "[aria-labelledby=cta-title]", name: "contact" }]} />
      <Contact />
    </>
  );
}
