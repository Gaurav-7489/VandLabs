/**
 * The full-width hairline wordmark at the foot of every page. It holds still; on hover it only
 * brightens a little, so the brand reads as a mark rather than a moving decoration.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1000 132"
      className={`opacity-80 transition-opacity duration-700 hover:opacity-100 ${className}`}
      role="img"
      aria-label="VandLabs"
      preserveAspectRatio="xMidYMid meet"
    >
      <text
        x="2"
        y="124"
        textLength="996"
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display), sans-serif", fontSize: 160, fontWeight: 200 }}
      >
        VANDLABS
      </text>
    </svg>
  );
}
