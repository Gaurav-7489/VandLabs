/** Section marker: [ 02 ] ■ Label, on a hairline that draws in. */
export function Eyebrow({ index, label }: { index: string; label: string }) {
  return (
    <div>
      <div className="h-px bg-line-2" data-reveal="line" aria-hidden />
      <p className="flex items-center justify-between pt-4" data-reveal>
        <span className="dot-label">{label}</span>
        <span className="label">[ {index} ]</span>
      </p>
    </div>
  );
}
