import { Cookie } from "@/components/consent/Cookie";
import styles from "./LegalPage.module.css";

const GIVEN = ["your full name", "you@company.com", "your company", "a service", "a budget range", "your message, word for word"];

/** What the contact form sends us. While the policy is read, one after the other is covered. */
export function Covered() {
  return (
    <div className={styles.sheet}>
      <p>Hello VandLabs,</p>
      <ul>
        {GIVEN.map((g, i) => <li key={g} style={{ ["--i" as string]: i }}><span>{g}</span></li>)}
      </ul>
    </div>
  );
}

/** A paragraph sign that fills up while the terms are read. */
export function Paragraph() {
  return <span className={styles.sign}>§</span>;
}

/** The cookie from the question about cookies. It is eaten while the page is read. */
export function EatenCookie() {
  return <Cookie className={styles.eaten} />;
}

/** The dots of each letter's cell: 1 2 3 down the left side, 4 5 6 down the right. */
const CELLS: [string, string][] = [["v", "1236"], ["a", "1"], ["n", "1345"], ["d", "145"], ["l", "123"], ["a", "1"], ["b", "12"], ["s", "234"]];

/** VandLabs in braille. The dots rise from the page while it is read. */
export function RaisedDots() {
  return (
    <div className={styles.braille}>
      {CELLS.map(([letter, dots], i) => (
        <div key={i} style={{ ["--i" as string]: i }}>
          <span>{["1", "4", "2", "5", "3", "6"].map((d) => <i key={d} data-up={dots.includes(d) ? "" : undefined} />)}</span>
          <b>{letter}</b>
        </div>
      ))}
    </div>
  );
}
