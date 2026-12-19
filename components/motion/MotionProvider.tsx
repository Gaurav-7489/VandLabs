"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** One place that makes every Framer Motion animation follow the reader's reduced-motion setting. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
