/** Section marker: a hairline that draws in, then a short label. */
export function Eyebrow({ label }: { label: string }) {
  return (
    <div>
      <div className="h-px bg-line-2" data-reveal="line" aria-hidden />
      <p className="pt-4" data-reveal>
        <span className="dot-label">{label}</span>
      </p>
    </div>
  );
}
