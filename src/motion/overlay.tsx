"use client";
import { Drawer } from "@base-ui/react/drawer";
import { Menu as BMenu } from "@base-ui/react/menu";
import { Popover as BPopover } from "@base-ui/react/popover";
import { Tooltip as BTooltip } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { cx } from "./cx";

type Side = "top" | "bottom" | "left" | "right";
type Align = "start" | "center" | "end";

/** Click-to-open panel anchored to its trigger (flips / shifts to stay on screen). */
export function Popover({
  trigger,
  children,
  side = "bottom",
  align = "center",
  open,
  onOpenChange,
  className,
}: {
  trigger: ReactElement;
  children: ReactNode;
  side?: Side;
  align?: Align;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  return (
    <BPopover.Root open={open} onOpenChange={onOpenChange ? (o) => onOpenChange(o) : undefined}>
      <BPopover.Trigger render={trigger} />
      <BPopover.Portal>
        <BPopover.Positioner className="m-positioner" side={side} align={align} sideOffset={8} collisionPadding={12}>
          <BPopover.Popup className={cx("m-popup m-popover", className)}>{children}</BPopover.Popup>
        </BPopover.Positioner>
      </BPopover.Portal>
    </BPopover.Root>
  );
}

export type MenuItem =
  | { label: ReactNode; onSelect: () => void; icon?: ReactNode; danger?: boolean; disabled?: boolean }
  | "separator";

/** Action menu ("⋯" button): items are full-width 44px rows, Danger items in red. */
export function Menu({
  trigger,
  items,
  side = "bottom",
  align = "end",
  className,
}: {
  trigger: ReactElement;
  items: MenuItem[];
  side?: Side;
  align?: Align;
  className?: string;
}) {
  return (
    <BMenu.Root>
      <BMenu.Trigger render={trigger} />
      <BMenu.Portal>
        <BMenu.Positioner className="m-positioner" side={side} align={align} sideOffset={6} collisionPadding={12}>
          <BMenu.Popup className={cx("m-popup m-menu", className)}>
            {items.map((it, i) =>
              it === "separator" ? (
                <BMenu.Separator key={`s${i}`} style={{ height: 1, margin: "6px 4px", background: "var(--m-border)" }} />
              ) : (
                <BMenu.Item
                  key={i}
                  className="m-menu-item"
                  data-danger={it.danger ? "true" : undefined}
                  disabled={it.disabled}
                  onClick={it.onSelect}
                >
                  {it.icon}
                  <span>{it.label}</span>
                </BMenu.Item>
              ),
            )}
          </BMenu.Popup>
        </BMenu.Positioner>
      </BMenu.Portal>
    </BMenu.Root>
  );
}

/** Wrap the app once so tooltips share timing (the second one opens instantly). */
export function TooltipProvider({ children, delay = 400 }: { children: ReactNode; delay?: number }) {
  return <BTooltip.Provider delay={delay}>{children}</BTooltip.Provider>;
}

/** Hint on hover / focus (desktop). On touch screens put the text on screen instead. */
export function Tooltip({ content, children, side = "top" }: { content: ReactNode; children: ReactElement; side?: Side }) {
  return (
    <BTooltip.Root>
      <BTooltip.Trigger render={children} />
      <BTooltip.Portal>
        <BTooltip.Positioner className="m-positioner" side={side} sideOffset={8} collisionPadding={8}>
          <BTooltip.Popup className="m-popup m-tooltip">{content}</BTooltip.Popup>
        </BTooltip.Positioner>
      </BTooltip.Portal>
    </BTooltip.Root>
  );
}

/** Phone navigation drawer from the left; swipe left or tap outside to close. */
export function SideDrawer({
  open,
  onOpenChange,
  children,
  className,
  label = "Menu",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <Drawer.Root open={open} onOpenChange={(o) => onOpenChange(o)} swipeDirection="left">
      <Drawer.Portal>
        <Drawer.Backdrop className="m-sheet-backdrop" />
        <Drawer.Viewport className="m-side-viewport">
          <Drawer.Popup className={cx("m-side-popup", className)} aria-label={label}>
            <Drawer.Content>{children}</Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
