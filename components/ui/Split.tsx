import { Fragment, type ReactNode } from "react";

/**
 * Wraps each word of a string in a mask so a parent with data-reveal="split" can slide the
 * words up one after another. Non-string children are returned unchanged.
 * `offset` continues the stagger index across several Split calls in one heading.
 */
export function Split({ children, offset = 0 }: { children: ReactNode; offset?: number }) {
  if (typeof children !== "string") return <>{children}</>;
  const words = children.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sw">
            <span style={{ ["--i" as string]: i + offset }}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/** Number of words, to continue a stagger in the next line. */
export const wordCount = (n: ReactNode) => (typeof n === "string" ? n.split(" ").length : 0);
