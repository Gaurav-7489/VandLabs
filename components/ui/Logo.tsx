/** The VandLabs "VL" mark, traced from the original brand artwork. Inherits the text colour. */
export function LogoMark({ className = "h-6 w-auto", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="300 320 660 470" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path fill="currentColor" d="M325 340H442L612 620L556 722Z" />
      <path fill="currentColor" d="M762 450H822L652 697H937L898 765H548Z" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-fg ${className}`}>
      <LogoMark className="h-[19px] w-auto" />
      <span className="text-[17px] font-normal tracking-[0.34em]">VANDLABS</span>
    </span>
  );
}

/**
 * Full-width hairline wordmark set in the thinnest display weight. Scales to its container
 * without clipping.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 132" className={className} role="img" aria-label="VandLabs" preserveAspectRatio="xMidYMid meet">
      <text
        x="2"
        y="124"
        textLength="996"
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        style={{ font: "100 160px var(--font-display), Inter, sans-serif" }}
      >
        VANDLABS
      </text>
    </svg>
  );
}
