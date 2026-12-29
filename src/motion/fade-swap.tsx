"use client";
import type { ReactNode } from "react";
import { cx } from "./cx";

/**
 * Skeleton → content hand-off. While loading, the skeleton holds the space;
 * when data arrives the content fades in in the same place (no fields popping in one by one).
 */
export function FadeSwap({
  loading,
  skeleton,
  children,
  className,
}: {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  if (loading) return <>{skeleton}</>;
  return <div className={cx("m-enter-fade", className)}>{children}</div>;
}

/** A solid skeleton block (no gradient). Size it with the app's own classes. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("m-skeleton", className)} aria-hidden="true" />;
}
