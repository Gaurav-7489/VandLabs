/**
 * Number odometer: every digit is a reel of 0–9 that rolls to its value, so changes read as a
 * counter turning over. Non-digits (".", "/") are set as they are. The real value is exposed to
 * assistive tech as plain text.
 */
export function Odometer({ value, className = "" }: { value: string; className?: string }) {
  const chars = value.split("");
  return (
    <span className={`odo ${className}`}>
      <span className="sr-only">{value}</span>
      <span className="odo" aria-hidden>
        {chars.map((c, i) =>
          /\d/.test(c) ? (
            <span key={i} className="odo-col">
              <span className="odo-reel" style={{ ["--v" as string]: Number(c), ["--k" as string]: chars.length - 1 - i }}>
                {"0123456789".split("").map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i}>{c}</span>
          ),
        )}
      </span>
    </span>
  );
}
