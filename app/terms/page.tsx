import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { LegalPage, type Section } from "@/components/legal/LegalPage";
import { Paragraph } from "@/components/legal/Pictures";

export const metadata = pageMetadata({ title: "Terms of Use", description: "Terms governing the use of the VandLabs website.", path: "/terms" });

const SECTIONS: Section[] = [
  {
    title: "Use of the site",
    body: (
      <p>
        You may browse the site and contact us for legitimate business purposes. You must not misuse it, interfere with
        its operation, or attempt to access it by automated means that place an unreasonable load on it.
      </p>
    ),
  },
  {
    title: "Intellectual property",
    body: (
      <p>
        The VandLabs name, logo, design, text, code and 3D work on this site belong to VandLabs or are used with
        permission. Client names, project imagery and testimonials belong to their respective owners and appear with
        their permission. You may not reuse them without written consent.
      </p>
    ),
  },
  {
    title: "No offer or warranty",
    body: (
      <p>
        Content on this site is provided for general information. It does not form an offer or contract; any engagement
        is governed by a separate written agreement. The site is provided &ldquo;as is&rdquo; without warranties of any kind.
      </p>
    ),
  },
  {
    title: "Security",
    id: "security",
    body: (
      <p>
        If you find a weakness in this site, please tell us first at <a href={`mailto:${site.email}?subject=Security`}>{site.email}</a> and
        give us time to close it before you write about it. Please don&rsquo;t look at, change or delete what belongs to others.
      </p>
    ),
  },
  { title: "Liability", body: <p>To the extent permitted by law, VandLabs is not liable for any loss arising from your use of this website.</p> },
  { title: "Changes", body: <p>We may update these terms from time to time. The date above shows when they last changed.</p> },
  { title: "Contact", body: <p>Questions about these terms can be sent to <a href={`mailto:${site.email}`}>{site.email}</a>.</p> },
];

export default function TermsPage() {
  return (
    <LegalPage
      path="/terms"
      title="Terms of Use"
      updated="December 2026"
      picture={<Paragraph />}
      intro={<>These terms govern your use of this website, operated by {site.legalName}. By using the site you agree to them.</>}
      sections={SECTIONS}
    />
  );
}
