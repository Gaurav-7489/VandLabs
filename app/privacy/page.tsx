import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ANALYTICS } from "@/lib/stored";
import { LegalPage, type Section } from "@/components/legal/LegalPage";
import { Covered } from "@/components/legal/Pictures";

export const metadata = pageMetadata({ title: "Privacy Policy", description: "How VandLabs collects, uses and protects personal information.", path: "/privacy" });

const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;
const SECTIONS: Section[] = [
  {
    title: "Information we collect",
    body: (
      <ul>
        <li>
          <strong className="text-fg">Enquiries.</strong> Your project brief is made in your browser, from what you enter on the
          contact page. It isn’t sent to our server. We receive it when you send it to us yourself, by WhatsApp, by email or in another
          app you choose, and then we receive what is in it: your name, how to reach you, and what you told us about your project.
        </li>
        <li>
          <strong className="text-fg">Searches.</strong> What you type into the search is sent to our server to be answered. We keep the
          words and their results for up to a day, so that the next answer is quicker, but not who asked.
        </li>
        <li>
          <strong className="text-fg">Technical data.</strong> Our hosting provider processes standard request data such as IP address,
          browser type and pages requested, to deliver the site securely and to prevent abuse.
        </li>
        <li>
          <strong className="text-fg">Limits.</strong> So that nobody can flood our message endpoint or the search, we count requests for up to
          ten minutes. For this we keep a fingerprint calculated from the IP address, not the address itself. In the same way we
          recognize a letter that was sent twice, without keeping its text.
        </li>
      </ul>
    ),
  },
  {
    title: "How we use it",
    body: (
      <>
        <ul>
          <li>To reply to your enquiry and discuss a potential engagement.</li>
          <li>To keep the website secure and protect it from spam and abuse.</li>
        </ul>
        <p>We do not sell personal information and we do not use it for advertising.</p>
      </>
    ),
  },
  {
    title: "Cookies",
    body: (
      <p>
        Everything this website keeps in your browser is listed, by name, on our page about <a href="/cookies">cookies</a>. What isn’t
        necessary waits for your yes{ANALYTICS ? ", Google Analytics included" : ""}, and you can take that back at the foot of any page.
      </p>
    ),
  },
  {
    title: "Service providers",
    body: (
      <p>
        We use trusted providers to host this website{ANALYTICS ? "," : " and"} to deliver email{ANALYTICS ? " and, if you agreed to it, to count visits" : ""}. They process data on our behalf and only as
        needed to provide their service. WhatsApp and your own email provider are not among them: when you send your brief through one
        of them, they process it under their own terms and privacy policies. A brief you download is an ordinary file, without
        encryption, and anybody you give it to can pass it on.
      </p>
    ),
  },
  { title: "Retention", body: <p>We keep enquiry correspondence only as long as needed to respond and for reasonable business records.</p> },
  { title: "Your rights", body: <p>You can ask us to access, correct or delete the personal information we hold about you by emailing {mail}. Depending on where you live, you may have further rights, such as receiving a copy, objecting to its use, or complaining to your data protection authority.</p> },
  { title: "Contact", body: <p>Questions about this policy can be sent to {mail}.</p> },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      path="/privacy"
      title="Privacy Policy"
      updated="December 2026"
      picture={<Covered />}
      intro={
        <>
          This policy explains what personal information {site.legalName} (&ldquo;VandLabs&rdquo;, &ldquo;we&rdquo;) collects through
          this website, why we collect it and the choices you have.
        </>
      }
      sections={SECTIONS}
    />
  );
}
