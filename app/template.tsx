import { PageTransition } from "@/components/motion/PageTransition";

/* A template remounts on every navigation, so each new page gets its entrance. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
