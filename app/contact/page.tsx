import { site, services } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { IconTile } from "@/components/ui/Icons";
import { ContactForm } from "@/components/sections/ContactForm";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Start a conversation with VandLabs about brand, digital platforms, AI automation or data intelligence.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <section data-scene="rings brand x=-4.2 alpha=0.45 scale=1.2" className="relative pb-24 pt-40 md:pt-52">
      <div className="container-x relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow hero-rise mb-8">
            Contact
          </p>
          <h1 className="display hero-rise text-[clamp(2.8rem,6vw,5.75rem)]" style={{ ["--d" as string]: "80ms" }}>
            Start a conversation.
          </h1>
          <p className="hero-rise mt-8 max-w-md text-[17px] leading-relaxed text-mute" style={{ ["--d" as string]: "160ms" }}>
            Tell us about the business, the problem and what success should look like. We read every enquiry
            ourselves.
          </p>
          <dl className="mt-14 space-y-8 border-t border-line pt-10">
            <div>
              <dt className="label">Email</dt>
              <dd className="mt-2 text-[19px]">
                <a href={`mailto:${site.email}`} className="link-underline">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="label">Location</dt>
              <dd className="mt-2 text-[17px]">{site.location}</dd>
            </div>
            <div>
              <dt className="label">We can help with</dt>
              <dd className="mt-4 grid gap-3 sm:grid-cols-2">
                {services.map((s) => (
                  <span key={s.slug} className="flex items-center gap-3 text-[15px]">
                    <IconTile name={s.title} />
                    {s.title}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
        <div className="panel p-6 sm:p-10 lg:col-span-6 lg:col-start-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
