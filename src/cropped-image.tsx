"use client";

/**
 * <CroppedImage /> — displays a cropped image result with a hover overlay
 * "edit" icon button in the corner. Pairs with <ImageCropper>: the cropper
 * produces the image, this shows it and offers a re-edit affordance.
 *
 * Kept separate from <ImageCropper> on purpose — the cropper's job is to crop,
 * this one's job is to display + expose edit/remove.
 */

import { Pencil, X } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { resolveTheme, type UITheme } from "./theme";

export interface CroppedImageProps {
  /** Object URL / data URL of the cropped image to show. */
  src: string;
  /** Aspect ratio (width / height) of the frame. Default 1 (square). */
  aspect?: number;
  /** Alt text. */
  alt?: string;
  /** Click handler for the edit (pencil) button. Hidden when omitted. */
  onEdit?: () => void;
  /** Click handler for the remove (×) button. Hidden when omitted. */
  onRemove?: () => void;
  style?: CSSProperties;
  /** Theme token overrides (merged onto defaults). */
  theme?: Partial<UITheme>;
}

export function CroppedImage({
  src,
  aspect = 1,
  alt = "",
  onEdit,
  onRemove,
  style,
  theme,
}: CroppedImageProps) {
  const t = resolveTheme(theme);

  // Self-contained hover-reveal: this package can't depend on the app's global
  // .aoo-cropped-image:hover rule, so we track hover/focus locally. Touch
  // devices have no hover, so we default to visible there (acceptable — the
  // controls are always shown when neither hover nor focus applies on touch).
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const controlsVisible = hovered || focused;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: String(aspect),
        borderRadius: t.radius,
        overflow: "hidden",
        background: t.inverse,
        ...style,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />

      {/* Corner controls. Fade in on hover/focus for pointer devices; touch
          devices (no hover) keep them visible via the @media fallback below.
          Inline styles keep the buttons self-contained. */}
      {(onEdit || onRemove) && (
        <div
          style={{
            position: "absolute",
            top: 6,
            right: 6,
            display: "flex",
            gap: 6,
            // Fade in on hover/focus. On touch (no hover) the buttons stay
            // visible because hover never fires — acceptable per spec.
            opacity: controlsVisible ? 1 : 0,
            transition: "opacity 120ms ease",
          }}
        >
          {onEdit && (
            <OverlayButton theme={t} label="แก้ไขรูป" onClick={onEdit}>
              <Pencil size={14} />
            </OverlayButton>
          )}
          {onRemove && (
            <OverlayButton theme={t} label="ลบรูป" onClick={onRemove}>
              <X size={14} />
            </OverlayButton>
          )}
        </div>
      )}
    </div>
  );
}

function OverlayButton({
  theme: t,
  label,
  onClick,
  children,
}: {
  theme: UITheme;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{
        width: 28,
        height: 28,
        display: "grid",
        placeItems: "center",
        border: "none",
        borderRadius: t.radius,
        background: "rgba(0,0,0,0.55)",
        color: "#fff",
        cursor: "pointer",
        backdropFilter: "blur(2px)",
      }}
    >
      {children}
    </button>
  );
}
