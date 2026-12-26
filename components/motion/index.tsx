"use client";

/**
 * Motion primitives (Framer Motion, the `motion` package) used across the site.
 *
 *   <Reveal>            fades and rises into place once, as it enters the viewport
 *   <Stagger>/<Item>    children arrive one after another
 *   <Lift>              a card that lifts under the pointer and settles back
 *   <Parallax>          drifts against the scroll while on screen
 *
 * Every primitive respects reduced motion through <MotionConfig reducedMotion="user"> in the
 * layout: movement is dropped, opacity changes stay short. Nothing above the fold should use
 * Reveal, so the first paint is never waiting on JavaScript.
 */

import { motion, useScroll, useTransform, type HTMLMotionProps, type Variants } from "motion/react";
import { useRef, type ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: "0px 0px -8% 0px" } as const;

type Tag = "div" | "section" | "header" | "footer" | "article" | "aside" | "ul" | "ol" | "li" | "p" | "span" | "h2" | "h3" | "figure" | "nav" | "dl";
type Base = Omit<HTMLMotionProps<"div">, "ref"> & { as?: Tag; [data: `data-${string}`]: string | number | undefined };

const itemVariants = (y: number, blur: boolean): Variants => ({
  hidden: { opacity: 0, y, filter: blur ? "blur(6px)" : "blur(0px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
});

export function Reveal({ as = "div", y = 28, delay = 0, blur = false, ...rest }: Base & { y?: number; delay?: number; blur?: boolean }) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={itemVariants(y, blur)}
      transition={{ delay }}
      {...rest}
    />
  );
}

export function Stagger({ as = "div", gap = 0.08, delay = 0, ...rest }: Base & { gap?: number; delay?: number }) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
      {...rest}
    />
  );
}

export function Item({ as = "div", y = 24, blur = false, ...rest }: Base & { y?: number; blur?: boolean }) {
  const M = motion[as] as typeof motion.div;
  return <M variants={itemVariants(y, blur)} {...rest} />;
}

export function Lift({ as = "div", y = -6, ...rest }: Base & { y?: number }) {
  const M = motion[as] as typeof motion.div;
  return <M whileHover={{ y }} whileTap={{ scale: 0.985 }} transition={{ type: "spring", stiffness: 320, damping: 26 }} {...rest} />;
}

/** Drifts by `amount` pixels across its time on screen (up when positive). */
export function Parallax({ amount = 60, className, children }: { amount?: number; className?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [amount, -amount]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/** A heading whose words rise one after another from behind a mask. */
export function SplitHeading({ as = "h2", text, className, id, accent }: { as?: "h1" | "h2" | "h3" | "p"; text: string; className?: string; id?: string; accent?: string }) {
  const M = motion[as] as typeof motion.h2;
  const words = text.split(" ");
  const accentWords = accent ? accent.split(" ") : [];
  return (
    <M
      id={id}
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
      aria-label={accent ? `${text} ${accent}` : text}
    >
      {[...words.map((w) => [w, false] as const), ...accentWords.map((w) => [w, true] as const)].map(([w, hi], i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-top">
          <motion.span
            className={`inline-block ${hi ? "text-accent" : ""}`}
            variants={{ hidden: { y: "105%" }, show: { y: "0%", transition: { duration: 0.75, ease: EASE } } }}
          >
            {w}
            {i < words.length + accentWords.length - 1 ? "\u00a0" : ""}
          </motion.span>
        </span>
      ))}
    </M>
  );
}
