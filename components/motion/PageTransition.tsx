import { ViewTransition, type ReactNode } from "react";

/**
 * The page's own layer in a route change. The old page leaves and the new one is drawn over it
 * (.page in app/globals.css), while the navigation bar and the background keep running in layers of
 * their own. It starts when the new page is ready, so it never delays a navigation, and a second
 * navigation simply cuts it short. Back and Forward swap at once and restore the scroll position;
 * the background still flows from one page's formation to the next.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

/** A project's cover: the same picture in a list and at the head of its case study. */
export function SharedCover({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`work-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
