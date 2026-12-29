"use client";
import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function read(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia(QUERY).matches ||
    document.documentElement.getAttribute("data-motion") === "reduce"
  );
}

function subscribe(cb: () => void): () => void {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  return () => {
    mq.removeEventListener("change", cb);
    mo.disconnect();
  };
}

/** true when the user (OS setting) or the app (<html data-motion="reduce">) wants less motion. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

/** App-level switch, e.g. from a settings toggle. "system" = follow the OS. */
export function setMotionPreference(pref: "system" | "reduce"): void {
  if (pref === "reduce") document.documentElement.setAttribute("data-motion", "reduce");
  else document.documentElement.removeAttribute("data-motion");
}
