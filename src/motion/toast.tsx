"use client";
import { Toaster as SonnerToaster, toast, type ToasterProps } from "sonner";
import { cx } from "./cx";

/**
 * One toaster per app (root layout). Colours come from the --m-* tokens in motion.css,
 * so light/dark follow the app's theme. Call toast.success("บันทึกแล้ว") anywhere.
 */
export function Toaster({ className, position = "top-center", ...rest }: ToasterProps) {
  return (
    <SonnerToaster
      className={cx("m-toaster", className)}
      position={position}
      gap={8}
      visibleToasts={3}
      duration={3000}
      {...rest}
    />
  );
}

export { toast };
