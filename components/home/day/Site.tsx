import styles from "./Site.module.css";

/* eslint-disable @next/next/no-img-element -- small fixed pictures, shown at one size */

/** The lamp of the story, as a drawing: the shop's logo, and one sale in the chart. */
export function LampMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M3 21C3 10.5 10.6 4 20 4s17 6.5 17 17c0 .9-.6 1.5-1.5 1.5h-31C3.6 22.5 3 21.9 3 21Z" />
      <path d="M16.8 22.5h6.4c-.5 4.7.2 7.7 2.3 9.7 1.4 1.3 3.3 1.5 3.3 2.8 0 .8-.6 1.2-1.4 1.2H12.6c-.8 0-1.4-.4-1.4-1.2 0-1.3 1.9-1.5 3.3-2.8 2.1-2 2.8-5 2.3-9.7Z" />
    </svg>
  );
}

/**
 * The website of the lamp shop, on the screen in its window. Every measure follows the width of the box
 * it is in, so it is the same page at any size, and the same one that the rendered picture shows.
 * `data-bought` on the box is the moment after the order.
 */
export function Site({ plain = false }: { plain?: boolean }) {
  return (
    <div className={styles.frame} data-plain={plain ? "" : undefined} aria-hidden>
      <div className={styles.site}>
        <div className={styles.bar}>
          <span className={styles.logo}><LampMark />Corner Lamps</span>
          <span className={styles.nav}><span>Lamps</span><span>Repairs</span><span>Visit</span></span>
          <span className={styles.bag}>Bag<i>1</i></span>
        </div>
        <div className={styles.hero}><img src="/images/night/lamp-table.webp" alt="" width={900} height={900} loading="lazy" decoding="async" /></div>
        <div className={styles.words}>
          <p className={styles.name}>The red one</p>
          <p className={styles.about}>Painted steel, and a warm light for the end of the day.</p>
          <p className={styles.price}>$64<span><b>4</b><b>3</b> in stock</span></p>
          <span className={styles.buy} data-buy=""><span>Order</span><span>Ordered</span></span>
        </div>
        <div className={styles.more}>
          {["cone", "globe", "bell"].map((n) => <img key={n} src={`/images/night/lamp-${n}.webp`} alt="" width={300} height={300} loading="lazy" decoding="async" />)}
        </div>
      </div>
    </div>
  );
}
