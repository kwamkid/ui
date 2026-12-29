"use client";
import { Toaster as SonnerToaster, toast, type ToasterProps } from "sonner";
import { cx } from "./cx";

/**
 * One toaster per app (root layout). Colours come from the --m-* tokens in motion.css,
 * so light/dark follow the app's theme. Call toast.success("บันทึกแล้ว") anywhere.
 *
 * Position: bottom-centre on every screen (owner 29 Dec 2569 · brand book v2 "โผล่จากล่าง"), like an
 * Android snackbar: near the thumb and next to the button that was pressed. On phones it sits above the
 * app's bottom bar: the app sets --m-toast-bottom (tab bar / sticky action bar height) in its globals;
 * the home-indicator safe area is added here.
 */
export function Toaster({ className, position = "bottom-center", ...rest }: ToasterProps) {
  return (
    <SonnerToaster
      className={cx("m-toaster", className)}
      position={position}
      offset={{ bottom: "calc(var(--m-toast-bottom, 0px) + 24px)" }}
      mobileOffset={{ bottom: "calc(var(--m-toast-bottom, 0px) + env(safe-area-inset-bottom, 0px) + 12px)", left: "12px", right: "12px" }}
      swipeDirections={["bottom", "left", "right"]}
      gap={8}
      visibleToasts={3}
      duration={3000}
      {...rest}
    />
  );
}

export { toast };
