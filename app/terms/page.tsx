import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/ui/LegalPage";

export const metadata = pageMetadata({ title: "Terms of Use", description: "Terms governing the use of the VandLabs website.", path: "/terms" });

export default function TermsPage() {
  return (
    <LegalPage path="/terms" title="Terms of Use" updated="December 2026">
      <p>
        These terms govern your use of this website, operated by {site.legalName}. By using the site you agree to them.
      </p>
      <h2>Use of the site</h2>
      <p>
        You may browse the site and contact us for legitimate business purposes. You must not misuse it, interfere with
        its operation, or attempt to access it by automated means that place an unreasonable load on it.
      </p>
      <h2>Intellectual property</h2>
      <p>
        The VandLabs name, logo, design, text, code and 3D work on this site belong to VandLabs or are used with
        permission. Client names, project imagery and testimonials belong to their respective owners and appear with
        their permission. You may not reuse them without written consent.
      </p>
      <h2>No offer or warranty</h2>
      <p>
        Content on this site is provided for general information. It does not form an offer or contract; any engagement
        is governed by a separate written agreement. The site is provided &ldquo;as is&rdquo; without warranties of any kind.
      </p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, VandLabs is not liable for any loss arising from your use of this website.</p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. The date above shows when they last changed.</p>
      <h2>Contact</h2>
      <p>
        Questions about these terms can be sent to <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </LegalPage>
  );
}
