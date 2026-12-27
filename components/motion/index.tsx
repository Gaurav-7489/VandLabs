/**
 * What comes into place once, as it comes into sight:
 *
 *   <Reveal>            fades and rises
 *   <Stagger>/<Item>    the items of a list do so one after another
 *   <SplitHeading>      the words of a headline rise one after another from behind a mask
 *
 * These only write the markup. The movement is CSS (data-rise in app/globals.css), which the browser runs beside
 * the scenes instead of between their frames, and components/layout/RevealObserver.tsx says when. Without scripts,
 * or if they never arrive, everything simply stands there.
 */

import type { CSSProperties, HTMLAttributes } from "react";

/** the site's curve for things that arrive, the same as --ease-out */
export const EASE = [0.22, 1, 0.36, 1] as const;

type Tag = "div" | "section" | "header" | "footer" | "article" | "aside" | "ul" | "ol" | "li" | "p" | "span" | "h2" | "h3" | "figure" | "nav" | "dl";
type Base = HTMLAttributes<HTMLElement> & { as?: Tag; [data: `data-${string}`]: string | number | undefined };

/** Only what differs from the style sheet is written into the page. */
const vars = (own: CSSProperties | undefined, ...pairs: [name: string, value: string | false][]) => {
  const set = pairs.filter(([, v]) => v !== false);
  return set.length || own ? ({ ...Object.fromEntries(set), ...own } as CSSProperties) : undefined;
};

export function Reveal({ as = "div", y = 28, delay = 0, style, ...rest }: Base & { y?: number; delay?: number }) {
  const As = as as "div";
  return <As data-rise="" style={vars(style, ["--from", y !== 28 && `${y}px`], ["--wait", delay > 0 && `${delay}s`])} {...rest} />;
}

export function Stagger({ as = "div", gap = 0.08, delay = 0, style, ...rest }: Base & { gap?: number; delay?: number }) {
  const As = as as "div";
  return <As data-rise="list" style={vars(style, ["--gap", gap !== 0.08 && `${gap}s`], ["--wait", delay > 0 && `${delay}s`])} {...rest} />;
}

export function Item({ as = "div", y = 24, style, ...rest }: Base & { y?: number }) {
  const As = as as "div";
  return <As data-rise-item="" style={vars(style, ["--from", y !== 24 && `${y}px`])} {...rest} />;
}

/** A heading whose words rise one after another from behind a mask. */
export function SplitHeading({ as = "h2", text, className, id, accent }: { as?: "h1" | "h2" | "h3" | "p"; text: string; className?: string; id?: string; accent?: string }) {
  const As = as as "h2";
  const words = [...text.split(" ").map((w) => [w, false] as const), ...(accent ? accent.split(" ").map((w) => [w, true] as const) : [])];
  return (
    <As id={id} className={className} data-rise="words" aria-label={accent ? `${text} ${accent}` : text}>
      {words.map(([w, hi], i) => (
        <span key={i} className="rise" aria-hidden style={i ? vars(undefined, ["--i", String(i)]) : undefined}>
          <span className={hi ? "text-accent" : undefined}>
            {w}
            {i < words.length - 1 ? "\u00a0" : ""}
          </span>
        </span>
      ))}
    </As>
  );
}
