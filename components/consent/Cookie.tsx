import { useId, type CSSProperties } from "react";
import styles from "./Cookie.module.css";

/** Where it is bitten, clockwise from the upper right: angle, how deep, how wide. */
const BITES = [[-42, 5, 10], [18, 6, 10.5], [-98, 4, 9.5], [74, 7, 11], [-154, 6, 10], [128, 6, 10.5], [-10, 17, 11.5]];
const CHIPS = [[24, 22, 3.4], [39, 30, 2.7], [21, 39, 2.9], [33, 45, 3.5], [44, 41, 2.3], [31, 31.5, 1.9], [15, 30, 2]];
const CRUMBS = [[50, 20, 1.5], [55, 25, 1], [47, 27, 1.1], [58, 18, 0.8], [43, 15, 1.2], [52, 32, 0.9], [38, 13, 0.8]];

/**
 * The red ball of this site, as a cookie. Every bite is a few teeth marks in its mask; --eaten says how many have
 * been taken (0 to 7, in between while one is being taken).
 */
export function Cookie({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className={`${styles.cookie} ${className}`} style={style} aria-hidden>
      <defs>
        <radialGradient id={`${id}-top`} cx="0.36" cy="0.28" r="0.8">
          <stop offset="0" stopColor="#ff8f82" />
          <stop offset="0.16" stopColor="#f5382f" />
          <stop offset="0.55" stopColor="#dc120c" />
          <stop offset="1" stopColor="#8a0704" />
        </radialGradient>
        <mask id={`${id}-left`}>
          <circle cx="32" cy="32" r="27" fill="#fff" />
          {BITES.map(([angle, deep, wide], i) => {
            const a = (angle * Math.PI) / 180, x = 32 + Math.cos(a) * (28 - deep), y = 32 + Math.sin(a) * (28 - deep), tx = -Math.sin(a), ty = Math.cos(a);
            return (
              <g key={i} className={styles.bite} style={{ "--i": i, transformOrigin: `${(32 + Math.cos(a) * 30).toFixed(2)}px ${(32 + Math.sin(a) * 30).toFixed(2)}px` } as CSSProperties}>
                {[-1, 0, 1].map((k) => <circle key={k} cx={(x + tx * k * wide * 0.72).toFixed(2)} cy={(y + ty * k * wide * 0.72).toFixed(2)} r={(wide * (k ? 0.52 : 0.62)).toFixed(2)} />)}
                <circle cx={(x + Math.cos(a) * wide * 0.7).toFixed(2)} cy={(y + Math.sin(a) * wide * 0.7).toFixed(2)} r={wide} />
              </g>
            );
          })}
        </mask>
      </defs>
      {/* its thickness, seen where it has been bitten */}
      <g mask={`url(#${id}-left)`} className={styles.under}><circle cx="32" cy="32" r="27" fill="#5d0402" /></g>
      <g mask={`url(#${id}-left)`}>
        <circle cx="32" cy="32" r="27" fill={`url(#${id}-top)`} />
        {CHIPS.map(([x, y, r]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={r} fill="#4a0302" /><circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.36} fill="#b8433b" /></g>)}
      </g>
      {CRUMBS.map(([x, y, r], i) => <circle key={i} className={styles.crumb} style={{ "--i": i } as CSSProperties} cx={x} cy={y} r={r} fill="#dc120c" />)}
    </svg>
  );
}
