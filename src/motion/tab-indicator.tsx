"use client";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { cx } from "./cx";

/**
 * Sliding underline / pill under the active tab.
 * The container must be position:relative; each tab carries data-tab-key="…".
 */
export function TabIndicator({
  containerRef,
  activeKey,
  variant = "underline",
  className,
}: {
  containerRef: RefObject<HTMLElement | null>;
  activeKey: string | number;
  variant?: "underline" | "pill";
  className?: string;
}) {
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  const ready = useRef(false);
  // Inside the container this layout effect runs before React attaches the container's ref on first mount;
  // one synchronous re-run then finds it.
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) {
      if (attempt === 0) setAttempt(1);
      return;
    }
    const measure = () => {
      const el = root.querySelector<HTMLElement>(`[data-tab-key="${String(activeKey)}"]`);
      if (!el) return setBox(null);
      setBox({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    const id = requestAnimationFrame(() => (ready.current = true));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(id);
    };
  }, [containerRef, activeKey, attempt]);

  if (!box) return null;
  return (
    <span
      aria-hidden="true"
      className={cx("m-tab-indicator", className)}
      data-variant={variant}
      data-ready={ready.current ? "true" : "false"}
      style={{ width: box.w, transform: `translateX(${box.x}px)` }}
    />
  );
}
