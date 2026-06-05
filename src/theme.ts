/**
 * Theme tokens for @kwamkid/ui components.
 *
 * Components are token-driven but NOT tied to any one app's CSS variables.
 * Each visual token defaults to a CSS `var(--…)` with a hard-coded fallback,
 * so a component works out-of-the-box in a plain project AND automatically
 * picks up an app's design tokens when those CSS vars exist. Override any
 * token per-instance via the `theme` prop.
 *
 * Example:
 *   <ImageCropper theme={{ accent: "#E2542F", inverse: "#211E18" }} … />
 */
export interface UITheme {
  /** Primary/accent color (active chips, focus rings). */
  accent: string;
  /** Soft accent background (active chip fill). */
  accentSoft: string;
  /** Page/surface background. */
  surface: string;
  /** Sunken background (image letterbox area). */
  inverse: string;
  /** Primary text. */
  fg1: string;
  /** Secondary text. */
  fg2: string;
  /** Border color. */
  border: string;
  /** Small radius. */
  radius: string;
}

/**
 * Defaults reference common CSS vars (so an app's tokens win when present)
 * with sensible literal fallbacks for a bare project.
 */
export const DEFAULT_THEME: UITheme = {
  accent: "var(--accent, #E2542F)",
  accentSoft: "var(--accent-soft, #FDEEEA)",
  surface: "var(--bg-surface, #ffffff)",
  inverse: "var(--bg-inverse, #211E18)",
  fg1: "var(--fg-1, #211E18)",
  fg2: "var(--fg-2, #4A4236)",
  border: "var(--border-2, #DDD3C2)",
  radius: "var(--r-md, 8px)",
};

/** Merge a partial override onto the defaults. */
export function resolveTheme(theme?: Partial<UITheme>): UITheme {
  return theme ? { ...DEFAULT_THEME, ...theme } : DEFAULT_THEME;
}
