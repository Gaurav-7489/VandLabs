import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/ui/LegalPage";

export const metadata = pageMetadata({ title: "Privacy Policy", description: "How VandLabs collects, uses and protects personal information.", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <LegalPage path="/privacy" title="Privacy Policy" updated="December 2026">
      <p>
        This policy explains what personal information {site.legalName} (&ldquo;VandLabs&rdquo;, &ldquo;we&rdquo;) collects through
        this website, why we collect it and the choices you have.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong className="text-fg">Enquiries.</strong> When you use the contact form we receive your name, email address, company
          (optional), the service and budget range you select and your message.
        </li>
        <li>
          <strong className="text-fg">Technical data.</strong> Our hosting provider processes standard request data such as IP address,
          browser type and pages requested, to deliver the site securely and to prevent abuse (for example, rate limiting
          the contact form).
        </li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To reply to your enquiry and discuss a potential engagement.</li>
        <li>To keep the website secure and protect it from spam and abuse.</li>
      </ul>
      <p>We do not sell personal information and we do not use it for advertising.</p>
      <h2>Service providers</h2>
      <p>
        We use trusted providers to host this website and to deliver email. They process data on our behalf and only as
        needed to provide their service.
      </p>
      <h2>Retention</h2>
      <p>We keep enquiry correspondence only as long as needed to respond and for reasonable business records.</p>
      <h2>Your rights</h2>
      <p>
        You can ask us to access, correct or delete the personal information we hold about you by emailing{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about this policy can be sent to <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </LegalPage>
  );
}
