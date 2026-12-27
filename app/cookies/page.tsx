import { CookieSettings, YourChoice } from "@/components/consent/CookieSettings";
import { LegalPage, type Section } from "@/components/legal/LegalPage";
import { EatenCookie } from "@/components/legal/Pictures";
import styles from "@/components/legal/LegalPage.module.css";
import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ANALYTICS, KINDS, STORED } from "@/lib/stored";

export const metadata = pageMetadata({ title: "Cookies", description: "Everything the VandLabs website keeps in your browser, by name, and how to change your mind.", path: "/cookies" });

const SECTIONS: Section[] = [
  {
    title: "What is kept",
    body: KINDS.map(({ kind, name }) => (
      <div key={kind} className={styles.stored}>
        <h3>{name}<span>{kind === "necessary" ? "Always on" : "Only with your yes"}</span></h3>
        <dl>
          {STORED.filter((s) => s.kind === kind).map((s) => (
            <div key={s.name}>
              <dt><code>{s.name}</code><span>{s.where}</span></dt>
              <dd>{s.what}</dd>
              <dd className={styles.long}>{s.long}</dd>
            </div>
          ))}
        </dl>
      </div>
    )),
  },
  {
    title: "Your choice",
    body: (
      <>
        <YourChoice />
        <p>We ask once and remember the answer for six months. Both answers take one click, and you can change yours at any time, here or at the foot of every page.</p>
        <CookieSettings className={`btn btn-ghost ${styles.settings}`}>Change my choice</CookieSettings>
        <p>If your browser sends a Global Privacy Control signal, we take that as a no and don’t ask at all.</p>
      </>
    ),
  },
  {
    title: "What you won’t find here",
    body: <p>No advertising cookies, no trackers of social networks, and no profiles of visitors.{ANALYTICS ? " Google Analytics is not loaded before you have agreed to it." : " We don’t count visitors with cookies either."}</p>,
  },
  {
    title: "Removing everything",
    body: <p>What you take back in the settings is deleted at once. To delete all of it, clear the data of this website in your browser’s settings. The site goes on working; it will only ask you again.</p>,
  },
  {
    title: "More",
    body: <p>What happens to the information you send us, and what our server keeps for a few minutes, is in our <a href="/privacy">privacy policy</a>. Questions can be sent to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>,
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      path="/cookies"
      title="Cookies"
      updated="December 2026"
      picture={<EatenCookie />}
      intro="This is everything our website keeps in your browser, by name. Most of it is gone when you close the tab, and what isn’t necessary waits for your yes."
      sections={SECTIONS}
    />
  );
}
