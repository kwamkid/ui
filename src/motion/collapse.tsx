"use client";
import type { ReactNode } from "react";
import { cx } from "./cx";

/** Expands / collapses to the content's natural height (CSS grid, no measuring). */
export function Collapse({ open, className, children }: { open: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={cx("m-collapse", className)} data-open={open ? "true" : "false"} aria-hidden={!open}>
      <div className="m-collapse-inner" inert={!open ? true : undefined}>
        {children}
      </div>
    </div>
  );
}
