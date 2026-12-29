"use client";
import * as React from "react";
import type { ReactNode } from "react";
import { NAV_BACK, NAV_FORWARD } from "./tokens";

type VTProps = {
  children?: ReactNode;
  enter?: Record<string, string> | string;
  exit?: Record<string, string> | string;
  default?: string;
};

// React 19.3 exports ViewTransition; earlier canaries used unstable_ViewTransition.
// Older React (Next 15 apps) has neither → PageTransition renders children as-is.
const VT: React.ComponentType<VTProps> | undefined =
  (React as unknown as Record<string, React.ComponentType<VTProps> | undefined>).ViewTransition ??
  (React as unknown as Record<string, React.ComponentType<VTProps> | undefined>).unstable_ViewTransition;

/** Whether this React build supports <ViewTransition>. */
export const supportsPageTransition = Boolean(VT);

/**
 * Wrap a page's content (in page.tsx, not in a layout).
 * Navigate with transitionTypes={[NAV_FORWARD]} (deeper) or [NAV_BACK] (back up):
 * slide; any other navigation: short fade. Browser back/swipe gives no type → fade.
 */
export function PageTransition({ children, variant = "slide" }: { children: ReactNode; variant?: "slide" | "fade" }) {
  if (!VT) return <>{children}</>;
  const map: Record<string, string> =
    variant === "slide"
      ? { [NAV_FORWARD]: "m-vt-forward", [NAV_BACK]: "m-vt-back", default: "m-vt-fade" }
      : { default: "m-vt-fade" };
  return (
    <VT enter={map} exit={map} default="none">
      {children}
    </VT>
  );
}

/**
 * For client-side view switches that are not route changes (tabs, list → detail inside one page):
 * runs the update as a transition tagged with a direction.
 */
export function navigateWithTransition(update: () => void, type: typeof NAV_FORWARD | typeof NAV_BACK | null = null) {
  const r = React as unknown as { addTransitionType?: (t: string) => void };
  React.startTransition(() => {
    if (type && r.addTransitionType) r.addTransitionType(type);
    update();
  });
}
