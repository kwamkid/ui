/**
 * JS access to the motion tokens. motion.css is the single source: JS reads the
 * CSS variables at runtime, so a value is changed in ONE place.
 */
export type MotionToken = "instant" | "fast" | "base" | "slow" | "pop" | "page";
export type MotionEase = "out" | "in" | "standard" | "sheet" | "pop";

const FALLBACK_MS: Record<MotionToken, number> = { instant: 100, fast: 120, base: 200, slow: 320, pop: 420, page: 320 };
const FALLBACK_EASE: Record<MotionEase, [number, number, number, number]> = {
  out: [0.22, 1, 0.36, 1],
  in: [0.4, 0, 1, 1],
  standard: [0.65, 0, 0.35, 1],
  sheet: [0.32, 0.72, 0, 1],
  pop: [0.34, 1.56, 0.64, 1],
};

function cssVar(name: string): string {
  if (typeof window === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Duration in milliseconds, e.g. motionMs("base") → 220. */
export function motionMs(token: MotionToken): number {
  const raw = cssVar(`--m-${token}`);
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return FALLBACK_MS[token];
  return raw.endsWith("ms") ? n : raw.endsWith("s") ? n * 1000 : n;
}

/** Easing as a cubic-bezier tuple (for Motion / Web Animations). */
export function motionEase(ease: MotionEase): [number, number, number, number] {
  const m = cssVar(`--m-ease-${ease}`).match(/cubic-bezier\(([^)]+)\)/);
  if (!m) return FALLBACK_EASE[ease];
  const parts = m[1].split(",").map((s) => parseFloat(s));
  return parts.length === 4 && parts.every(Number.isFinite)
    ? (parts as [number, number, number, number])
    : FALLBACK_EASE[ease];
}

/** Distance in px, e.g. motionDistance("md") → 12 (0 under reduced motion). */
export function motionDistance(size: "sm" | "md" | "page"): number {
  const n = parseFloat(cssVar(`--m-dist-${size}`));
  return Number.isFinite(n) ? n : size === "sm" ? 4 : size === "md" ? 12 : 28;
}

/** Transition types for React <ViewTransition> / Next <Link transitionTypes>. */
export const NAV_FORWARD = "nav-forward";
export const NAV_BACK = "nav-back";
