"use client";
import type { CSSProperties, ElementType, ReactNode } from "react";
import { cx } from "./cx";

export type RevealVariant = "fade" | "up" | "down" | "pop";

type RevealProps = {
  as?: ElementType;
  variant?: RevealVariant;
  /** Position in a list: gives a small stagger (capped). */
  index?: number;
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>;

const MAX_STAGGER_ITEMS = 8;

/** Plays a short enter animation when it mounts. Use sparingly. */
export function Reveal({ as: Tag = "div", variant = "up", index = 0, className, style, ...rest }: RevealProps) {
  const i = Math.min(Math.max(index, 0), MAX_STAGGER_ITEMS);
  return (
    <Tag
      className={cx(`m-enter-${variant}`, className)}
      style={{ ...(style as CSSProperties), ["--m-i" as string]: i }}
      {...rest}
    />
  );
}
