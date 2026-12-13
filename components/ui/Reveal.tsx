"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { PropsWithChildren } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

type RevealProps = PropsWithChildren<{
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section";
  id?: string;
}>;

/** Fades and lifts its content in once it scrolls into view. */
export default function Reveal({
  children,
  className,
  delay = 0,
  y = 16,
  as = "div",
  id,
}: RevealProps) {
  const reduce = useReducedMotion();
  const Tag = as === "section" ? motion.section : motion.div;

  return (
    <Tag
      id={id}
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

const containerVariants: Variants = {
  hidden: {},
  show: (stagger: number) => ({
    transition: { staggerChildren: stagger },
  }),
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE },
  },
};

/** Container whose <StaggerItem> children animate in one after another. */
export function Stagger({
  children,
  className,
  stagger = 0.08,
}: PropsWithChildren<{ className?: string; stagger?: number }>) {
  return (
    <motion.div
      className={className}
      variants={containerVariants}
      custom={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) {
  return (
    <motion.div className={className} variants={itemVariants}>
      {children}
    </motion.div>
  );
}
