/**
 * One-shot feedback overlays (amgo brand book v2 §07, owner 29 Dec 2569). Plain DOM so any handler can
 * call them after a success without wiring state. Look lives in motion.css (.m-fx-*). Respects reduced motion.
 */
import { haptic } from "./haptics";

function reduced(): boolean {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.getAttribute("data-motion") === "reduce"
  );
}

function mount(el: HTMLElement, ms: number) {
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), ms);
}

/** Big tick drawing itself in the middle of the screen — check-in, sale saved, shift closed. */
export function successCheck(): void {
  haptic("success");
  if (reduced()) return;
  const el = document.createElement("div");
  el.className = "m-fx-check";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><path d="m20 33 8 8 16-17"/></svg>';
  mount(el, 1300);
}

/** Small flat confetti burst — an approval or a finished goal. Keep it rare so it feels special. */
export function confetti(): void {
  haptic("success");
  if (reduced()) return;
  const box = document.createElement("div");
  box.className = "m-fx-burst";
  box.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 18; i++) {
    const b = document.createElement("i");
    const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.4;
    const dist = 70 + Math.random() * 70;
    b.style.setProperty("--x", `${Math.cos(angle) * dist}px`);
    b.style.setProperty("--y", `${Math.sin(angle) * dist - 30}px`);
    b.style.setProperty("--c", `var(--m-confetti-${(i % 5) + 1})`);
    if (i % 2) b.style.borderRadius = "50%";
    box.appendChild(b);
  }
  mount(box, 1200);
}
