import { site, services } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/sections/ContactForm";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Start a conversation with VandLabs about brand, digital platforms, AI automation or data intelligence.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <section className="relative border-b border-line pb-24 pt-40 md:pt-52">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-50" aria-hidden />
      <svg
        className="pointer-events-none absolute right-0 top-28 hidden h-[420px] w-[min(640px,60vw)] md:block"
        viewBox="0 0 640 420"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 330 H220 L300 250 H520 V120 H640" stroke="#141414" strokeOpacity="0.22" strokeWidth="1" pathLength={1} className="draw" style={{ ["--len" as string]: 1 }} />
        <path d="M120 420 V300 L200 220 H360" stroke="#ff650f" strokeOpacity="0.55" strokeWidth="1" pathLength={1} className="draw" style={{ ["--len" as string]: 1, ["--d" as string]: "300ms" }} />
        {[[220, 330], [300, 250], [520, 250], [520, 120], [360, 220]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x - 4} y={y - 4} width="8" height="8" fill="#141414" fillOpacity="0.5" />
        ))}
      </svg>
      <div className="container-x relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="label hero-rise mb-8 flex items-center gap-3">
            <span className="inline-block size-1.5 bg-cyan" aria-hidden />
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
              <dd className="mt-3 flex flex-wrap gap-2">
                {services.map((s) => (
                  <span key={s.slug} className="border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-mute">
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
