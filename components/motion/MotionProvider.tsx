"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Around everything that Motion moves (the menus): makes it follow the reader's reduced-motion setting. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
