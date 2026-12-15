/**
 * Re-mounted on every navigation (the shared header in layout.tsx stays put). The destination's
 * content enters in one 420 ms ease-out move; its own sections then reveal in order (label, heading,
 * description, CTA, visual) through the existing hero-rise and split-heading classes.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
