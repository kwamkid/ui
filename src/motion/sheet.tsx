"use client";
import { Drawer } from "@base-ui/react/drawer";
import { useSyncExternalStore, type ReactNode } from "react";
import { cx } from "./cx";

export type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Sticky bottom row (buttons). Stays above the home indicator and the keyboard. */
  footer?: ReactNode;
  children?: ReactNode;
  /** From 640px wide: "center" = centred dialog (default), "sheet" = stay a bottom sheet. */
  desktop?: "center" | "sheet";
  /** Preset heights, e.g. [0.5, 1] (fractions of the viewport) or ["320px", 1]. */
  snapPoints?: Array<number | string>;
  /** Show the × button in the header. */
  showClose?: boolean;
  closeLabel?: string;
  /** Name read by screen readers when there is no visible `title` (menus, pickers). */
  ariaLabel?: string;
  className?: string;
  bodyClassName?: string;
};

// Same width as the CSS that turns desktop="center" into a dialog.
const CENTER_QUERY = "(min-width: 640px)";
function subscribeWide(cb: () => void): () => void {
  const mq = window.matchMedia(CENTER_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function useWide(): boolean {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(CENTER_QUERY).matches, () => false);
}

/**
 * Bottom sheet on phones, centred dialog on desktop. Swipe down to close,
 * backdrop follows the finger, keyboard-aware for forms, safe-area aware.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  footer,
  children,
  desktop = "center",
  snapPoints,
  showClose = true,
  closeLabel = "Close",
  ariaLabel,
  className,
  bodyClassName,
}: SheetProps) {
  // A centred dialog is not a sheet: a mouse drag on its header/footer must not close it.
  const wide = useWide();
  const noSwipe = desktop === "center" && wide;
  return (
    <Drawer.Root open={open} onOpenChange={(o) => onOpenChange(o)} snapPoints={snapPoints}>
      <Drawer.Portal>
        <Drawer.Backdrop className="m-sheet-backdrop" />
        <Drawer.VirtualKeyboardProvider>
          <Drawer.Viewport className="m-sheet-viewport" data-desktop={desktop}>
            <Drawer.Popup className={cx("m-sheet-popup", className)} data-base-ui-swipe-ignore={noSwipe ? "" : undefined}>
              {!title && ariaLabel && <Drawer.Title className="m-visually-hidden">{ariaLabel}</Drawer.Title>}
              <div className="m-sheet-handle" aria-hidden="true" />
              {(title || showClose) && (
                <div className="m-sheet-header">
                  {title ? <Drawer.Title className="m-sheet-title">{title}</Drawer.Title> : <span className="m-sheet-title" />}
                  {showClose && (
                    <Drawer.Close className="m-sheet-close m-pressable" aria-label={closeLabel}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </Drawer.Close>
                  )}
                </div>
              )}
              {description && <Drawer.Description className="m-sheet-description">{description}</Drawer.Description>}
              <Drawer.Content className={cx("m-sheet-body", bodyClassName)}>{children}</Drawer.Content>
              {footer && <div className="m-sheet-footer">{footer}</div>}
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.VirtualKeyboardProvider>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
