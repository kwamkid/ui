"use client";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { useMemo, type ElementType, type ReactNode } from "react";
import { motionDistance, motionEase, motionMs } from "./tokens";

/**
 * Once in the root layout of an app that uses Motion-backed parts: loads the small
 * feature set lazily and makes every Motion animation follow the user's reduced-motion setting.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

type AnimatedListProps<T> = {
  items: T[];
  getKey: (item: T) => string | number;
  renderItem: (item: T, index: number) => ReactNode;
  as?: "div" | "ul" | "ol";
  itemAs?: "div" | "li";
  className?: string;
  itemClassName?: string;
  /** Animate the rows that are there on first render (default false: only later changes). */
  animateInitial?: boolean;
};

/**
 * Rows slide in when added, collapse out when removed (e.g. an order leaving "to ship"),
 * and the rest glide into place. Needs <MotionProvider> above it.
 */
export function AnimatedList<T>({
  items,
  getKey,
  renderItem,
  as = "div",
  itemAs = "div",
  className,
  itemClassName,
  animateInitial = false,
}: AnimatedListProps<T>) {
  const t = useMemo(
    () => ({
      enter: motionMs("base") / 1000,
      exit: motionMs("fast") / 1000,
      ease: motionEase("out"),
      dist: motionDistance("md"),
    }),
    [],
  );
  const Wrapper = as as ElementType;
  const Item = (itemAs === "li" ? m.li : m.div) as typeof m.div;
  return (
    <Wrapper className={className}>
      <AnimatePresence initial={animateInitial} mode="popLayout">
        {items.map((item, i) => (
          <Item
            key={getKey(item)}
            layout="position"
            className={itemClassName}
            initial={{ opacity: 0, y: t.dist }}
            animate={{ opacity: 1, y: 0, transition: { duration: t.enter, ease: t.ease } }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: t.exit, ease: t.ease } }}
            transition={{ layout: { duration: t.enter, ease: t.ease } }}
          >
            {renderItem(item, i)}
          </Item>
        ))}
      </AnimatePresence>
    </Wrapper>
  );
}
