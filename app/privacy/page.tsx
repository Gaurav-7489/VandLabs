import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/ui/LegalPage";

/** Update this date whenever the policy changes. */
const LAST_UPDATED = "14 December 2026";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How VandLabs collects, uses, stores and protects business and enquiry information, and how to exercise your privacy rights or opt out of marketing.",
  path: "/privacy",
});

const PRIVACY_MAILTO = "mailto:hello@vandlabs.com?subject=Privacy%20Request%20%E2%80%93%20VandLabs";
const OPT_OUT_MAILTO = "mailto:hello@vandlabs.com?subject=Opt%20Out%20of%20Marketing";

const sections = [
  { id: "who-we-are", label: "Who we are" },
  { id: "information-we-collect", label: "Information we collect" },
  { id: "how-we-use", label: "How we use information" },
  { id: "retention-sharing", label: "Retention and sharing" },
  { id: "third-parties", label: "Third-party services" },
  { id: "your-rights", label: "Your privacy rights" },
  { id: "marketing", label: "Marketing opt-out" },
  { id: "cookies", label: "Cookies and analytics" },
  { id: "changes", label: "Changes to this policy" },
];

/** Visible placeholder for information VandLabs has not yet confirmed. Remove each once verified. */
function TBC({ children }: { children: React.ReactNode }) {
  return <span className="rounded-sm bg-accent/15 px-1.5 py-0.5 font-mono text-[13px] text-fg">{children}</span>;
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy, built on trust." updated={LAST_UPDATED}>
      <p>
        VandLabs builds software, websites and intelligent systems for businesses. We collect only the information we need to
        communicate with businesses and respond to enquiries, and we explain below what we do with it and the choices you have.
      </p>

      <nav aria-label="On this page" className="not-prose border-y border-line py-6">
        <p className="label mb-4">On this page</p>
        <ol className="grid gap-x-8 gap-y-2 text-[15px] sm:grid-cols-2">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="link-underline text-fg">
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <h2 id="who-we-are">1. Who we are</h2>
      <p>
        This policy applies to VandLabs, a technology and software solutions company covering its Studio and Intelligence divisions.
      </p>
      <ul>
        <li>
          <strong className="text-fg">Company:</strong> VandLabs
        </li>
        <li>
          <strong className="text-fg">Contact email:</strong> <a href={`mailto:${site.email}`}>{site.email}</a>
        </li>
        <li>
          <strong className="text-fg">Business address:</strong> <TBC>[INSERT VERIFIED BUSINESS ADDRESS]</TBC>
        </li>
      </ul>

      <h2 id="information-we-collect">2. Information we collect</h2>
      <p>We collect only information relevant to our business operations and to our communications with you.</p>
      <h3 className="text-[17px] font-semibold text-fg">Business contact information</h3>
      <ul>
        <li>Names and professional contact details.</li>
        <li>Business email addresses.</li>
        <li>Company names and publicly available business information.</li>
        <li>Relevant contact details taken from publicly accessible business websites.</li>
      </ul>
      <h3 className="text-[17px] font-semibold text-fg">Information you provide directly</h3>
      <ul>
        <li>
          Details submitted through the contact form on this website: name, email address, company (optional), the service you are
          interested in, your budget range and your message.
        </li>
        <li>Emails you send directly to VandLabs.</li>
        <li>Project requirements, enquiries and other communications.</li>
      </ul>
      <h3 className="text-[17px] font-semibold text-fg">Technical information</h3>
      <p>
        When you visit this website, our hosting provider processes standard request data, such as IP address, browser type and pages
        requested, to deliver the site securely and to prevent abuse. For example, we limit how often the contact form can be submitted
        from the same IP address.
      </p>

      <h2 id="how-we-use">3. How we use information, and our legal basis</h2>
      <p>We use this information to:</p>
      <ul>
        <li>Contact businesses about web development and software services.</li>
        <li>Introduce relevant technology solutions.</li>
        <li>Respond to enquiries and project requests.</li>
        <li>Manage client relationships.</li>
        <li>Improve website performance and user experience.</li>
        <li>Maintain business records and operational communications.</li>
      </ul>
      <p>
        <strong className="text-fg">Legal basis (EU and UK GDPR).</strong> Where data protection law applies, we may rely on our legitimate
        interests in running and promoting a business-to-business services company, to contact relevant business representatives about
        services that are likely to be of interest to their organisation. We do this only after weighing those interests against the
        rights and expectations of the people concerned. Where we process information to respond to your enquiry or to take steps you
        ask for before a contract, we rely on that necessity instead.
      </p>
      <p>
        Legitimate interest does not automatically permit every marketing message. Electronic marketing is also governed by the EU
        ePrivacy Directive as implemented in each member state, and in the United Kingdom by the Privacy and Electronic Communications
        Regulations (PECR). Those rules can require prior consent for marketing emails to individual subscribers, with different rules
        for corporate subscribers. We follow the rules that apply to each recipient, and we always provide a simple way to opt out.
      </p>
      <p>
        <strong className="text-fg">United States.</strong> Our marketing emails comply with the CAN-SPAM Act, including an accurate
        sender identity, an accurate subject line and a working opt-out. Some US states have additional rules that may apply.
      </p>

      <h2 id="retention-sharing">4. Retention and sharing</h2>
      <ul>
        <li>
          We keep information only for as long as it is reasonably necessary for the purpose it was collected for, or for any legal
          obligation that applies to us.
        </li>
        <li>Information that is no longer needed is securely deleted or anonymised.</li>
        <li>
          <strong className="text-fg">We do not sell personal information.</strong>
        </li>
        <li>
          We share information with trusted service providers only when necessary to operate our business. They process it on our
          behalf under contractual obligations and according to our instructions.
        </li>
      </ul>
      <p>
        Our specific retention periods are being finalised. <TBC>[RETENTION SCHEDULE: TO BE CONFIRMED BY VANDLABS]</TBC>
      </p>

      <h2 id="third-parties">5. Third-party services</h2>
      <p>
        The following external services may process information on our behalf. Each provider processes information under its own privacy
        policy and applicable contractual terms.
      </p>
      <ul>
        <li>
          <strong className="text-fg">Resend</strong> (transactional email). Delivers contact form enquiries to our inbox and sends the
          optional confirmation email to the person who submitted the form.
        </li>
        <li>
          <strong className="text-fg">Website hosting (Vercel).</strong> Hosts and serves this website. <TBC>[CONFIRM HOSTING PROVIDER]</TBC>
        </li>
        <li>
          <strong className="text-fg">Business email hosting.</strong> Hosts the hello@vandlabs.com mailbox.{" "}
          <TBC>[EMAIL PROVIDER: TO BE CONFIRMED]</TBC>
        </li>
        <li>
          <strong className="text-fg">CRM (HubSpot).</strong> Manages business contacts and relationships.{" "}
          <TBC>[NOT CONFIRMED: REMOVE THIS ITEM IF HUBSPOT IS NOT USED]</TBC>
        </li>
      </ul>
      <p>
        Fonts are served from our own website, so your browser does not contact a font provider when you visit this site.
      </p>

      <h2 id="your-rights">6. Your privacy rights</h2>
      <p>Depending on where you live, you may have the right to:</p>
      <ul>
        <li>
          <strong className="text-fg">Access</strong> the personal information we hold about you.
        </li>
        <li>
          <strong className="text-fg">Correct</strong> information that is inaccurate or incomplete.
        </li>
        <li>
          <strong className="text-fg">Request deletion</strong> of your information, where it is no longer needed or you have a valid
          reason to ask.
        </li>
        <li>
          <strong className="text-fg">Object</strong> to certain processing, including processing based on legitimate interests.
        </li>
        <li>
          <strong className="text-fg">Withdraw consent</strong> at any time, where we rely on consent.
        </li>
        <li>
          <strong className="text-fg">Opt out</strong> of marketing communications at any time.
        </li>
      </ul>
      <p>
        To exercise any of these rights, email us at the address below. We may ask you to confirm your identity before we act on a
        request.
      </p>
      <p>
        <a href={PRIVACY_MAILTO} className="inline-flex min-h-11 items-center border border-fg px-5 py-2.5 text-[15px] font-medium text-fg no-underline transition-colors hover:bg-fg hover:text-ink">
          Make a privacy request
        </a>
      </p>
      <p>
        You can also complain to your local data protection authority. In the United Kingdom that is the Information Commissioner&rsquo;s
        Office (ico.org.uk).
      </p>

      <section
        id="marketing"
        aria-labelledby="marketing-title"
        className="not-prose my-12 border-l-[3px] border-accent bg-ink-2 p-6 md:p-10"
      >
        <p className="label mb-4">Marketing</p>
        <h2 id="marketing-title" className="mt-0 text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-tight tracking-[-0.03em] text-fg">
          Don&rsquo;t want to hear from us?
        </h2>
        <p className="mt-4 max-w-[58ch] text-[16px] leading-relaxed text-mute">
          If you no longer want to receive marketing emails from VandLabs, you can opt out in one step. The link opens a pre-addressed
          email. Send it, and we will stop sending you marketing emails.
        </p>
        <a
          href={OPT_OUT_MAILTO}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center bg-fg px-6 py-3 text-[16px] font-medium text-ink no-underline transition-opacity hover:opacity-85 sm:w-auto"
        >
          Opt out of future marketing emails
        </a>
        <p className="mt-6 max-w-[58ch] text-[15px] leading-relaxed text-mute">
          Opting out of marketing does not stop essential service communications, such as replies to enquiries you have made or
          messages about a project you are working on with us.
        </p>
      </section>

      <h2 id="cookies">7. Cookies and analytics</h2>
      <p>
        This website does not set cookies, does not load analytics or advertising scripts, and does not embed third-party content such as
        videos, maps or social media widgets. Because no non-essential cookies or tracking technologies are in use, no cookie consent
        banner is shown.
      </p>
      <p>
        If we add analytics, advertising or other non-essential tracking in future, we will update this section first, show a consent
        choice where the law requires one, and load those technologies only after consent is given. You will be able to change your
        choice later.
      </p>

      <h2 id="changes">8. Changes to this policy</h2>
      <p>
        We may update this policy when our services, providers or legal requirements change. The date at the top of this page shows when
        it was last updated.
      </p>
      <p>
        Questions about this policy can be sent to <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </LegalPage>
  );
}
