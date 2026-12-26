import styles from "./Car.module.css";

/** Where its tyres touch the ground, as a share of its height; and the tyres' radius and places, as shares of its width. */
export const TYRES = { ground: 0.9817, radius: 0.0713, rear: 0.2092, front: 0.8575 };

/**
 * The car from the photograph, with wheels that turn: rotate every [data-wheel], and fade in the
 * [data-spin] ones as it gets fast. Put it in a box of 2610 by 820. `beam`: headlights at night.
 */
export function Car({ beam = true }: { beam?: boolean }) {
  return (
    <span className={styles.car}>
      {beam ? <span className={styles.beam} /> : null}
      <span className={styles.rear}><i data-wheel /><i data-wheel data-spin /></span>
      <span className={styles.front}><i data-wheel /><i data-wheel data-spin /></span>
    </span>
  );
}
