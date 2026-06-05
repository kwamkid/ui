"use client";

/**
 * <ImageCropper /> — Instagram/Canva-style cropper: a FIXED-shape crop frame
 * with the image dragged + zoomed INSIDE it. The frame's shape comes from the
 * selected aspect chip; the image pans/zooms within it to choose what shows.
 *
 * Aspect chips:
 *   - "เต็มรูป" (null) → frame matches the image's own ratio, so the whole
 *     image fits with nothing cropped (zoom 1 shows it all).
 *   - 1:1 / 4:5 / 16:9 → fixed frame; smartcrop.js seeds the initial framing
 *     (favours faces / salient regions); the user drags/zooms to adjust.
 *
 * Built on react-easy-crop — the standard "drag image inside a fixed frame"
 * UX everyone knows from IG. (react-image-crop does the opposite — a draggable
 * box over a static image — which tested as confusing here.)
 *
 * smartcrop seeds the framing via `initialCroppedAreaPixels`; the library
 * converts that region to (crop, zoom) itself — no hand-rolled math.
 */

import { useCallback, useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import smartcrop from "smartcrop";
import { resolveTheme, type UITheme } from "./theme";

/** Serializable crop state for re-edit. */
export interface CropState {
  /** Chosen crop region in natural-image pixels (re-seed via this). */
  croppedAreaPixels: Area;
  /** The committed aspect. null = full image (natural ratio). */
  selectedAspect: number | null;
}

/** A selectable aspect ratio. `aspect: null` = "เต็มรูป" (whole image). */
export interface AspectOption {
  label: string;
  aspect: number | null;
}

export const DEFAULT_ASPECT_OPTIONS: AspectOption[] = [
  { label: "เต็มรูป", aspect: null },
  { label: "1:1", aspect: 1 },
  { label: "4:5", aspect: 4 / 5 },
  { label: "9:16", aspect: 9 / 16 },
  { label: "16:9", aspect: 16 / 9 },
  { label: "1.91:1", aspect: 1.91 },
];

export interface ImageCropperProps {
  /** Object URL or data URL of the source image. */
  src: string;
  /**
   * Selectable aspect ratios shown as chips. First entry is the initial
   * selection — defaults to "เต็มรูป" (whole image).
   */
  aspectOptions?: AspectOption[];
  /** Restore a previous crop (re-edit) instead of auto-seeding. */
  initialCrop?: CropState | null;
  /** Target output longer-edge length in px. Default 1080. */
  outputSize?: number;
  /** Output mime. Default image/jpeg. */
  outputType?: "image/jpeg" | "image/png";
  /** JPEG quality 0–1. Default 0.9. */
  quality?: number;
  /** Called with the cropped Blob + crop state (for re-edit). */
  onConfirm: (blob: Blob, cropState: CropState) => void;
  /** Called when the user cancels. */
  onCancel: () => void;
  /** Theme token overrides (merged onto defaults). */
  theme?: Partial<UITheme>;
}

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = 0.2;

export function ImageCropper({
  src,
  aspectOptions = DEFAULT_ASPECT_OPTIONS,
  initialCrop = null,
  outputSize = 1080,
  outputType = "image/jpeg",
  quality = 0.9,
  onConfirm,
  onCancel,
  theme,
}: ImageCropperProps) {
  const t = resolveTheme(theme);

  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [areaPixels, setAreaPixels] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  // Image's natural aspect (w/h), probed on load — used as the frame ratio for
  // "เต็มรูป" so the whole image fits.
  const [naturalAspect, setNaturalAspect] = useState<number | null>(null);

  const [selectedAspect, setSelectedAspect] = useState<number | null>(
    initialCrop ? initialCrop.selectedAspect : (aspectOptions[0]?.aspect ?? null),
  );

  // Region to seed the framing from — smartcrop (fresh) or caller (re-edit).
  // react-easy-crop converts it to (crop, zoom) via initialCroppedAreaPixels.
  const [seedArea, setSeedArea] = useState<Area | null>(
    initialCrop?.croppedAreaPixels ?? null,
  );

  // The aspect the frame actually uses. "เต็มรูป" → the image's natural ratio.
  const effectiveAspect = selectedAspect ?? naturalAspect ?? 1;

  // Probe natural dimensions once per src.
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled && img.naturalHeight > 0) {
        setNaturalAspect(img.naturalWidth / img.naturalHeight);
      }
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  // smartcrop-seed the framing for a fixed aspect. "เต็มรูป" needs no seed —
  // zoom 1 already shows the whole image. Skip on re-edit (seed preset above).
  const seedForAspect = useCallback(
    (aspect: number | null) => {
      if (aspect === null) {
        setSeedArea(null);
        setZoom(1);
        setCrop({ x: 0, y: 0 });
        return;
      }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        let cw = img.naturalWidth;
        let ch = cw / aspect;
        if (ch > img.naturalHeight) {
          ch = img.naturalHeight;
          cw = ch * aspect;
        }
        smartcrop
          .crop(img, { width: cw, height: ch })
          .then(({ topCrop }) => {
            setSeedArea({
              x: topCrop.x,
              y: topCrop.y,
              width: topCrop.width,
              height: topCrop.height,
            });
          })
          .catch(() => {
            // smartcrop failed — clear seed; cropper centers itself.
            setSeedArea(null);
          });
      };
      img.src = src;
    },
    [src],
  );

  // Apply the initial seed on mount (skip re-edit, which restored seedArea).
  useEffect(() => {
    if (initialCrop) return;
    seedForAspect(selectedAspect);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  function onAspectChange(aspect: number | null) {
    setSelectedAspect(aspect);
    seedForAspect(aspect);
  }

  const onCropComplete = useCallback((_area: Area, pixels: Area) => {
    setAreaPixels(pixels);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!areaPixels) return;
    setBusy(true);
    try {
      const blob = await renderCroppedBlob(
        src,
        areaPixels,
        outputSize,
        outputType,
        quality,
      );
      if (blob)
        onConfirm(blob, { croppedAreaPixels: areaPixels, selectedAspect });
    } finally {
      setBusy(false);
    }
  }, [areaPixels, src, outputSize, outputType, quality, onConfirm, selectedAspect]);

  const clampZoom = (z: number) =>
    Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(z * 100) / 100));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Aspect chips */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {aspectOptions.map((opt) => {
          const isActive = selectedAspect === opt.aspect;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => onAspectChange(opt.aspect)}
              style={{
                padding: "5px 12px",
                fontSize: 13,
                fontWeight: 500,
                border: `1px solid ${isActive ? t.accent : t.border}`,
                background: isActive ? t.accentSoft : t.surface,
                color: isActive ? t.accent : t.fg2,
                borderRadius: t.radius,
                cursor: "pointer",
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Fixed-shape frame; the image pans + zooms inside it. */}
      {/* Outer: centers the frame + caps its footprint. Inner: the actual
          crop frame, sized purely by aspectRatio (NO maxHeight — that would
          override the ratio and squish the frame for tall aspects like 4:5).
          We cap the LONG edge via maxWidth/maxHeight on the outer wrapper so a
          4:5 frame doesn't run off-screen, while the ratio stays exact. */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            // Width drives the ratio; cap so tall frames stay on screen. For
            // wide/portrait the frame fits within a 380×475 box.
            width: effectiveAspect >= 1 ? "100%" : "auto",
            maxWidth: 380,
            height: effectiveAspect >= 1 ? "auto" : 475,
            aspectRatio: String(effectiveAspect),
            background: t.inverse,
            borderRadius: t.radius,
            overflow: "hidden",
          }}
        >
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          aspect={effectiveAspect}
          minZoom={ZOOM_MIN}
          maxZoom={ZOOM_MAX}
          // "เต็มรูป" → contain (whole image visible, nothing cropped). Fixed
          // ratios → cover so the image FILLS the crop frame (no black bars)
          // and the user pans/zooms to choose what shows.
          // ALWAYS "contain": react-easy-crop's "cover" mis-computes the cover
          // axis (stretches the image). "contain" never distorts: zoom 1 shows
          // the whole image inside the frame; the user zooms in to fill + crop.
          // This is the real IG behaviour. NEVER change to "cover".
          objectFit="contain"
          restrictPosition
          showGrid={selectedAspect !== null}
          // Seed framing from smartcrop / re-edit; remount when seed or aspect
          // changes so the prop (read once on mount) re-applies.
          key={`${effectiveAspect}-${seedArea ? JSON.stringify(seedArea) : "full"}`}
          initialCroppedAreaPixels={seedArea ?? undefined}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
        />
        </div>
      </div>

      {/* Zoom controls */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          fontSize: 13,
          color: t.fg2,
        }}
      >
        <span>ซูม</span>
        <CropperButton
          theme={t}
          variant="secondary"
          onClick={() => setZoom((z) => clampZoom(z - ZOOM_STEP))}
          disabled={zoom <= ZOOM_MIN}
          aria-label="ซูมออก"
        >
          <Minus size={16} />
        </CropperButton>
        <input
          type="range"
          min={ZOOM_MIN}
          max={ZOOM_MAX}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(clampZoom(Number(e.target.value)))}
          style={{ flex: 1, accentColor: t.accent }}
        />
        <CropperButton
          theme={t}
          variant="secondary"
          onClick={() => setZoom((z) => clampZoom(z + ZOOM_STEP))}
          disabled={zoom >= ZOOM_MAX}
          aria-label="ซูมเข้า"
        >
          <Plus size={16} />
        </CropperButton>
      </div>

      <div
        style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
      >
        <CropperButton theme={t} variant="secondary" onClick={onCancel} disabled={busy}>
          ยกเลิก
        </CropperButton>
        <CropperButton theme={t} variant="primary" onClick={handleConfirm} disabled={busy || !areaPixels}>
          {busy ? "กำลังครอป…" : "ใช้รูปนี้"}
        </CropperButton>
      </div>
    </div>
  );
}

/**
 * Small inline-styled button replacing the app's shared <Button>. Two variants:
 * primary = filled accent; secondary = bordered surface. Matches the original
 * `size="sm"` footprint.
 */
function CropperButton({
  theme: t,
  variant = "primary",
  disabled,
  children,
  ...rest
}: {
  theme: UITheme;
  variant?: "primary" | "secondary";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const isPrimary = variant === "primary";
  return (
    <button
      type="button"
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        padding: "6px 12px",
        fontSize: 13,
        fontWeight: 500,
        lineHeight: 1,
        border: `1px solid ${isPrimary ? t.accent : t.border}`,
        background: isPrimary ? t.accent : t.surface,
        color: isPrimary ? "#fff" : t.fg1,
        borderRadius: t.radius,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * Render the chosen crop region to a canvas and return a Blob. `area` is in
 * source-image pixel space (from react-easy-crop's onCropComplete).
 */
async function renderCroppedBlob(
  src: string,
  area: Area,
  outputSize: number,
  type: string,
  quality: number,
): Promise<Blob | null> {
  const img = await loadImage(src);
  const ratio = area.width / area.height;
  const outW = ratio >= 1 ? outputSize : Math.round(outputSize * ratio);
  const outH = ratio >= 1 ? Math.round(outputSize / ratio) : outputSize;
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, outW, outH);
  return new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b), type, quality),
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
