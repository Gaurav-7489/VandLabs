"use client";

import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { EASE } from "@/components/motion";

// The first page a visitor lands on paints at once (no waiting on JavaScript for the first view);
// every page after that, reached by navigating, rises in.
let firstView = true;

export function PageTransition({ children }: { children: ReactNode }) {
  const animate = !firstView;
  useEffect(() => {
    firstView = false;
  }, []);
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 24 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
