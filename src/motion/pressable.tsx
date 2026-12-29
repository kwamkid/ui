"use client";
import { forwardRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { cx } from "./cx";
import { haptic, type HapticKind } from "./haptics";

/** Class to add to an app's own Button/row/card so it gets the shared press feel. */
export const PRESSABLE_CLASS = "m-pressable";

type PressableProps = {
  as?: ElementType;
  /** Vibrate on press (Android / native shell only). */
  hapticOnPress?: HapticKind | false;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<"button">, "className" | "children">;

/** Anything pressable: shrinks slightly while held. CSS only. */
export const Pressable = forwardRef<HTMLElement, PressableProps>(function Pressable(
  { as: Tag = "button", hapticOnPress = false, className, onPointerDown, ...rest },
  ref,
) {
  return (
    <Tag
      ref={ref}
      className={cx(PRESSABLE_CLASS, className)}
      onPointerDown={(e: React.PointerEvent<HTMLButtonElement>) => {
        if (hapticOnPress) haptic(hapticOnPress);
        onPointerDown?.(e);
      }}
      {...(Tag === "button" && !("type" in rest) ? { type: "button" } : {})}
      {...rest}
    />
  );
});
