import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/sections/ContactForm";
import { CopyEmail } from "@/components/ui/Toaster";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Item, Stagger } from "@/components/motion";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Start a project with VandLabs: brand identity, websites, custom software, AI automation or data and business intelligence.",
  path: "/contact",
  ownImage: true,
});

const NEXT = [
  { t: "We read it", b: "A person on the team reads your message, not an autoresponder." },
  { t: "We reply", b: "With questions, or a suggestion for a short call to understand the problem." },
  { t: "We propose", b: "A written scope, approach and cost, so you can decide before any work starts." },
];

export default function ContactPage() {
  return (
    <section data-theme="contact" className="relative pb-24 pt-24 md:pt-28">
      <div className="container-x relative">
        <Breadcrumbs items={[{ label: "Contact", href: "/contact" }]} />
        <div className="grid gap-16 pt-10 md:pt-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="t-eyebrow hero-in">Start a project</p>
            <h1 className="t-display mt-5 hero-in" style={{ ["--i" as string]: 1 }}>
              Tell us what you’re trying to achieve.
            </h1>
            <p className="t-lead mt-7 max-w-[42ch] text-mute hero-in" style={{ ["--i" as string]: 2 }}>
              The business, the problem, and what success should look like. If you are not sure which service you need, say so. Working that out is
              part of the job.
            </p>
            <dl className="mt-12 space-y-8 border-t border-line pt-8">
              <div>
                <dt className="t-eyebrow">Email</dt>
                <dd className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-[19px]">
                  <a href={`mailto:${site.email}`} className="text-link">
                    {site.email}
                  </a>
                  <CopyEmail email={site.email} />
                </dd>
              </div>
              <div>
                <dt className="t-eyebrow">Studio</dt>
                <dd className="mt-2 text-[17px]">{site.location}</dd>
              </div>
            </dl>
            <Stagger as="ol" gap={0.1} delay={0.3} className="mt-12 border-t border-line" aria-label="What happens next">
              {NEXT.map((n, i) => (
                <Item as="li" y={14} key={n.t} className="grid grid-cols-[2.5rem_1fr] border-b border-line py-4">
                  <span className="font-mono text-[13px] leading-[1.8] text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-[17px] font-medium">{n.t}</span>
                    <span className="mt-1 block text-[15px] leading-snug text-mute">{n.b}</span>
                  </span>
                </Item>
              ))}
            </Stagger>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="border border-line bg-ink-2 p-6 md:p-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
