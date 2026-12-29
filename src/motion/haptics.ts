/**
 * Haptic feedback. Android web: navigator.vibrate. iOS web: no API (silently no-op).
 * A native shell (Capacitor etc.) registers a bridge once with setHapticsBridge().
 */
export type HapticKind = "tap" | "success" | "warning" | "error";

const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  success: [10, 40, 14],
  warning: [18, 60, 18],
  error: [24, 50, 24, 50, 24],
};

let bridge: ((kind: HapticKind) => void) | null = null;
let enabled = true;

export function setHapticsBridge(fn: ((kind: HapticKind) => void) | null): void {
  bridge = fn;
}

export function setHapticsEnabled(on: boolean): void {
  enabled = on;
}

export function haptic(kind: HapticKind = "tap"): void {
  if (!enabled || typeof window === "undefined") return;
  if (bridge) {
    bridge(kind);
    return;
  }
  const nav = navigator as Navigator & { vibrate?: (p: number | number[]) => boolean };
  if (typeof nav.vibrate === "function") nav.vibrate(PATTERNS[kind]);
}
