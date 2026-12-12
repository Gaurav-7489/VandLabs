import { useId } from "react";

/** The VandLabs "VL" mark, traced from the original brand artwork. */
export function LogoMark({ className = "h-6 w-auto", title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="300 320 660 470" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <defs>
        <linearGradient id={`vl-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2f4f7" />
          <stop offset="0.45" stopColor="#a9afb8" />
          <stop offset="0.7" stopColor="#e4e7eb" />
          <stop offset="1" stopColor="#8b919a" />
        </linearGradient>
      </defs>
      <path fill={`url(#vl-${id})`} d="M325 340H442L612 620L556 722Z" />
      <path fill={`url(#vl-${id})`} d="M762 450H822L652 697H937L898 765H548Z" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark className="h-[22px] w-auto" />
      <span className="text-[15px] font-medium tracking-[0.32em] text-fg">VANDLABS</span>
    </span>
  );
}
