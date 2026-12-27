import { LegalPage, type Section } from "@/components/legal/LegalPage";
import { RaisedDots } from "@/components/legal/Pictures";
import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Accessibility", description: "What we do so that everyone can use the VandLabs website, what is not there yet, and how to tell us.", path: "/accessibility" });

const SECTIONS: Section[] = [
  {
    title: "What you can count on",
    body: (
      <ul>
        <li><strong className="text-fg">Without a mouse.</strong> Every link, menu, form and demo works from the keyboard, and you can always see where you are. Press <kbd>/</kbd> on any page to search.</li>
        <li><strong className="text-fg">With a screen reader.</strong> The text is real text in a sensible order, under real headings. Drawings and scenes that only decorate are skipped, and what a scene explains is also written next to it.</li>
        <li><strong className="text-fg">Without motion.</strong> If your device is set to reduce motion, scenes stand still, nothing flies in, and pages have their normal length.</li>
        <li><strong className="text-fg">Larger or smaller.</strong> Text can be enlarged to twice its size, and the pages adapt to narrow and to wide windows.</li>
        <li><strong className="text-fg">Without sound.</strong> There is none.</li>
        <li><strong className="text-fg">On older devices.</strong> Where 3D can’t be drawn, you get pictures and the same words.</li>
      </ul>
    ),
  },
  {
    title: "How we check",
    body: (
      <p>
        We work toward level AA of the Web Content Accessibility Guidelines (WCAG) 2.2. Before we publish a change, automatic checks
        go over every page, a script walks through each of them with the Tab key, and the site is tried with motion switched off and
        without 3D. This is our own evaluation: an independent audit has not taken place.
      </p>
    ),
  },
  {
    title: "What is not perfect",
    body: (
      <p>
        On a device that allows motion, the home page tells its stories while you scroll, and some of those stretches are long. The
        round button at the lower right skips to the next part, and the menu and the search lead past all of it.
      </p>
    ),
  },
  {
    title: "Tell us",
    body: (
      <p>
        If something here is hard to use, write to <a href={`mailto:${site.email}?subject=Accessibility`}>{site.email}</a>. It helps to
        know the page, and what you use to read it. If you would rather not use the contact form, an email is just as good.
      </p>
    ),
  },
];

export default function AccessibilityPage() {
  return (
    <LegalPage
      path="/accessibility"
      title="Accessibility"
      updated="December 2026"
      picture={<RaisedDots />}
      intro="This site is full of motion and 3D. None of it should stand between you and what you came for, however you read, point or listen."
      sections={SECTIONS}
    />
  );
}
