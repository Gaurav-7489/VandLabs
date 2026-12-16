/** A still study of the rotating frame for the interior pages. */
export function FramePrint() {
  return (
    <svg viewBox="-240 -240 480 480" aria-hidden className="frame-print">
      {Array.from({ length: 38 }, (_, i) => (
        <rect key={i} x="-148" y="-148" width="296" height="296" rx="20"
          transform={`rotate(${i * 2.6}) scale(${1 - i * .021})`}
          fill="none" stroke="currentColor" strokeWidth="1.3" strokeOpacity={1 - i * .016} />
      ))}
    </svg>
  );
}
