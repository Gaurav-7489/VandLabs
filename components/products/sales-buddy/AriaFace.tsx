import styles from "./AriaFace.module.css";

/** Aria as the product draws her. Used where the solid one cannot be shown. */
export function AriaFace({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`${styles.face} ${className ?? ""}`} role="img" aria-label="Aria, the friendly robot face of Sales Buddy">
      <g className={styles.antenna}>
        <line x1="60" y1="10" x2="60" y2="26" stroke="#2D2A4A" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="10" r="7" fill="#FFC93C" />
      </g>
      <rect x="8" y="52" width="12" height="26" rx="6" fill="#FFC93C" />
      <rect x="100" y="52" width="12" height="26" rx="6" fill="#FFC93C" />
      <rect x="16" y="24" width="88" height="80" rx="30" fill="#4C5BF0" />
      <rect x="26" y="36" width="68" height="54" rx="22" fill="#fff" />
      <g className={styles.eyes} fill="#2D2A4A">
        <ellipse cx="46" cy="58" rx="6" ry="8" />
        <ellipse cx="74" cy="58" rx="6" ry="8" />
      </g>
      <circle cx="36" cy="72" r="5" fill="#FF9EC4" opacity="0.8" />
      <circle cx="84" cy="72" r="5" fill="#FF9EC4" opacity="0.8" />
      <rect x="50" y="72" width="20" height="7" rx="3.5" fill="#2D2A4A" />
    </svg>
  );
}
