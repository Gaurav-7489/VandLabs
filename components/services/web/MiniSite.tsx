import type { CSSProperties } from "react";
import styles from "./MiniSite.module.css";

export type Words = { title: string; line: string; price: string };
export const WORDS: Words = { title: "Your bike, fixed by tomorrow.", line: "Bring it in before noon. No appointment needed.", price: "15" };

/** A bicycle in a few lines. Its wheels turn with --turn. */
export function Bike({ className }: { className?: string }) {
  const wheel = (x: number) => (
    <g className={styles.wheel} style={{ transformOrigin: `${x}px 150px` }}>
      <circle cx={x} cy={150} r={57} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI;
        return <path key={i} strokeWidth={1.4} d={`M${(x + Math.cos(a) * 55).toFixed(2)} ${(150 + Math.sin(a) * 55).toFixed(2)}L${(x - Math.cos(a) * 55).toFixed(2)} ${(150 - Math.sin(a) * 55).toFixed(2)}`} />;
      })}
      <circle cx={x} cy={150} r={5} fill="currentColor" />
    </g>
  );
  return (
    <svg viewBox="20 30 325 186" className={className} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {wheel(88)}
      {wheel(275)}
      <path d="M88 150 143 82 163 154ZM143 82 241 77M163 154 246 96M139 66 163 154" />
      <path d="M238 58 249 104C254 122 262 138 275 150M236 58 C246 50 266 52 270 62" />
      <path d="M121 64C132 60 146 61 160 65" strokeWidth={9} />
      <g className={styles.crank}>
        <circle cx={163} cy={154} r={13} />
        <path d="M163 154 181 174M173 175H190M163 154 145 134M136 133H153" />
      </g>
    </svg>
  );
}

const PRICES = [["Flat tyre", ""], ["New brakes", "29"], ["Full service", "79"]];

/**
 * A small website for a made-up bicycle workshop. It lays itself out by the width it is given.
 * `layer` shows one part of its making: the plan, the look, the words, or what a machine reads.
 */
export function MiniSite({ words = WORDS, layer, style }: { words?: Words; layer?: "plan" | "look" | "words" | "code"; style?: CSSProperties }) {
  return (
    <div className={styles.site} data-layer={layer} style={style}>
      <div className={styles.bar} data-tag="header">
        <span className={styles.name} data-tag="a home">Corner Bikes</span>
        <span className={styles.nav} data-tag="nav"><b>Repairs</b><b>Prices</b><b>Find us</b></span>
        <span className={styles.menu} aria-hidden><i /><i /></span>
      </div>
      <div className={styles.hero}>
        <div className={styles.say}>
          <p className={styles.title} data-tag="h1">{words.title || " "}</p>
          <p className={styles.line} data-tag="p">{words.line}</p>
          <span className={styles.book} data-tag="button"><b>Book a repair</b></span>
        </div>
        <div className={styles.picture} data-tag="img, described"><Bike className={styles.bike} /></div>
      </div>
      <div className={styles.prices} data-tag="section">
        {PRICES.map(([t, p], i) => (
          <span key={t} className={styles.price} data-tag={i ? undefined : "h2"}><b>{t}</b><b>${i ? p : words.price}</b></span>
        ))}
      </div>
      <div className={styles.foot} data-tag="footer"><b>Open today until 18:00</b><b>12 Corner Street</b></div>
    </div>
  );
}

/** The same workshop as it was: everything at once, at one fixed width. */
export function OldSite() {
  return (
    <div className={styles.old}>
      <p className={styles.oldTop}>*** Welcome to the homepage of Corner Bikes!!! ***</p>
      <div className={styles.oldRow}>
        <ul>{["Home", "News (2014)", "About the owner", "Our philosophy", "Repairs", "Accessories", "Helmets", "Gallery 1", "Gallery 2", "Partners", "Guestbook", "Imprint"].map((t) => <li key={t}><u>{t}</u></li>)}</ul>
        <div className={styles.oldMain}>
          <p className={styles.oldH}>Dear visitors, we are pleased to welcome you on our internet presence</p>
          <p>Corner Bikes was founded with a passion for everything on two wheels. Our qualified and motivated team stands for quality, service, tradition and innovation. Since then a lot has happened and we have continued to develop in all areas for our customers.</p>
          <p>For repairs please observe the acceptance times in the PDF document (see downloads, subject to change). Prices on request.</p>
          <div className={styles.oldPics}>{[0, 1, 2, 3].map((i) => <span key={i}><Bike /></span>)}</div>
          <p className={styles.oldNew}>NEW! Winter check campaign!</p>
        </div>
        <div className={styles.oldSide}><b>Opening hours</b><span>Mon to Thu 9 to 12:30 and 14 to 18, Fri 9 to 12:30, Sat closed (except first Sat)</span><b>Weather</b><span>loading…</span><b>Visitors</b><span>0004817</span></div>
      </div>
      <p className={styles.oldFoot}>Best viewed at 1024 x 768. Please switch off your pop-up blocker.</p>
    </div>
  );
}
