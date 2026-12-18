import { site, services } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/sections/ContactForm";
import { CopyEmail } from "@/components/ui/Toaster";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Start a conversation with VandLabs about brand, digital platforms, AI automation or data intelligence.",
  path: "/contact",
  ownImage: true,
});

export default function ContactPage() {
  return (
    <section data-theme="contact" className="relative border-b border-line pb-24 pt-40 md:pt-52">
      <div className="container-x relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="label hero-rise mb-8 flex items-center gap-3">
            <span className="inline-block size-1.5 bg-accent" aria-hidden />
            Contact
          </p>
          <h1 className="display hero-rise text-[clamp(2.8rem,6vw,5.75rem)]" style={{ ["--d" as string]: "80ms" }}>
            Start a conversation.
          </h1>
          <p className="hero-rise mt-8 max-w-md text-[17px] leading-relaxed text-mute" style={{ ["--d" as string]: "160ms" }}>
            Tell us about the business, the problem and what success should look like. The sooner we understand it, the
            sooner we can start. We read every enquiry ourselves.
          </p>
          <dl className="mt-14 space-y-8 border-t border-line pt-10">
            <div>
              <dt className="label">Email</dt>
              <dd className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[19px]">
                <a href={`mailto:${site.email}`} className="link-underline">
                  {site.email}
                </a>
                <CopyEmail email={site.email} />
              </dd>
            </div>
            <div>
              <dt className="label">Location</dt>
              <dd className="mt-2 text-[17px]">{site.location}</dd>
            </div>
            <div>
              <dt className="label">We can help with</dt>
              <dd className="mt-3 flex flex-wrap gap-2">
                {services.map((s) => (
                  <span key={s.slug} className="pill text-mute">
                    {s.title}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
