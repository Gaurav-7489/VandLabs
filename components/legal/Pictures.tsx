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
