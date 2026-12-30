import { discovery, services, site, works } from "@/lib/content";
import { channels } from "@/lib/channels";
import { pageMetadata } from "@/lib/seo";
import { Desk } from "@/components/contact/Desk";
import { Letter } from "@/components/contact/Letter";
import { Guide } from "@/components/home/Guide";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CopyEmail } from "@/components/ui/Toaster";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Start a project with VandLabs: brand identity, websites, custom software, AI automation or data and business intelligence.",
  path: "/contact",
  ownImage: true,
});

export default function ContactPage() {
  return (
    <>
      <section data-hero data-ambient="0" aria-labelledby="page-title" className="relative pb-24 pt-24 md:pb-36 md:pt-28">
        <div className="container-x grid gap-x-[5vw] gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,min(50vw,52rem))]">
          <div className="flex flex-col lg:sticky lg:top-28 lg:h-[calc(100svh-9.5rem)] lg:justify-between">
            <Breadcrumbs items={[{ label: "Contact", href: "/contact" }]} />
            <div className="pt-10 lg:pt-0">
              <h1 id="page-title" className="hero-in t-display max-w-[11ch]" style={{ ["--i" as string]: 1, fontSize: "clamp(2.875rem, 1rem + 5.2vw, 7rem)" }}>Tell us what you’re trying to achieve.</h1>
              <p className="t-lead hero-in mt-6 max-w-[34ch]" style={{ ["--i" as string]: 2 }}>If you are not sure which service you need, say so. Working that out is part of the job.</p>
              <p className="hero-in mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-[17px]" style={{ ["--i" as string]: 3 }}>
                <span className="text-mute">Rather write an email?</span>{" "}
                <a href={`mailto:${site.email}`} className="text-link">{site.email}</a>{" "}
                <CopyEmail email={site.email} />
              </p>
              <p className="hero-in flex flex-wrap items-center gap-x-3 text-[17px]" style={{ ["--i" as string]: 3 }}>
                <span className="text-mute">Rather talk?</span>{" "}
                <a href={`tel:${channels.phone.tel}`} className="text-link">{channels.phone.shown}</a>
              </p>
            </div>
          </div>
          <Letter works={works.filter((w) => w.published).map(({ slug, title }) => ({ slug, title }))} known={[...services, discovery].map(({ slug, problems }) => ({ slug, problems }))} />
        </div>
      </section>
      <Desk />
      <Guide stops={[{ at: "[aria-labelledby=page-title]", name: "your letter" }, { at: "#next", name: "what happens next" }, { at: "footer", name: "the end of the page" }]} />
    </>
  );
}
