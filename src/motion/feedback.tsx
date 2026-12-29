"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { haptic } from "./haptics";
import { motionMs } from "./tokens";

/* ─── CountUp (from amgo) ────────────────────────────────────────────────── */
function parse(v: ReactNode): { n: number; decimals: number; grouped: boolean } | null {
  if (typeof v === "number" && Number.isFinite(v)) {
    const s = String(v);
    return { n: v, decimals: s.includes(".") ? s.split(".")[1].length : 0, grouped: Math.abs(v) >= 1000 };
  }
  if (typeof v === "string" && /^-?[\d,]+(\.\d+)?$/.test(v.trim())) {
    const t = v.trim();
    return { n: Number(t.replace(/,/g, "")), decimals: t.includes(".") ? t.split(".")[1].length : 0, grouped: t.includes(",") };
  }
  return null;
}

/**
 * Number that runs up to its value: from 0 on first show, from the old value when it changes
 * (dashboard stats, tab counts). Strings like "1,234" or "12.5" are parsed; anything else renders as is.
 * For digits that roll in place (money totals that change often) use NumberTicker from /motion/number.
 */
export function CountUp({ value, duration = 600, decimals }: { value: ReactNode; duration?: number; decimals?: number }) {
  const target = parse(value);
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (!target) return;
    const reduce =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.getAttribute("data-motion") === "reduce";
    if (reduce) {
      setShown(target.n);
      from.current = target.n;
      return;
    }
    const start = performance.now();
    const a = from.current;
    const b = target.n;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / duration)); // a frame can be stamped before start
      const at = a + (b - a) * (1 - Math.pow(1 - p, 3));
      from.current = at; // a cancelled run continues from here (StrictMode runs effects twice in dev)
      setShown(at);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target?.n]);

  if (!target) return <>{value}</>;
  const d = decimals ?? target.decimals;
  return (
    <span style={{ fontVariantNumeric: "tabular-nums" }}>
      {shown.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: target.grouped })}
    </span>
  );
}

/* ─── ProgressRing (from amgo) ───────────────────────────────────────────── */
const R = 26;
const C = 2 * Math.PI * R;

/** Ring that fills to value (0–1) on first show. Centre = children (e.g. "6.5"). */
export function ProgressRing({
  value,
  size = 64,
  tone,
  children,
  label,
  className,
}: {
  value: number;
  size?: number;
  /** CSS colour, default the accent. */
  tone?: string;
  children?: ReactNode;
  label?: string;
  className?: string;
}) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(Math.max(0, Math.min(1, value))));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <span
      className={cx("m-ring", className)}
      role="img"
      aria-label={label}
      style={{ ["--size" as string]: `${size}px`, ...(tone ? { ["--tone" as string]: tone } : {}) }}
    >
      <svg viewBox="0 0 60 60" aria-hidden="true">
        <circle className="m-ring-bg" cx="30" cy="30" r={R} />
        <circle className="m-ring-fg" cx="30" cy="30" r={R} strokeDasharray={C} strokeDashoffset={C * (1 - shown)} />
      </svg>
      {children != null && <span className="m-ring-centre">{children}</span>}
    </span>
  );
}

/* ─── SwipeConfirm (from amgo) ───────────────────────────────────────────── */
const DONE_AT = 0.85;

/**
 * Drag the thumb to the end to run the action — stops accidental taps on check-out, close shift,
 * save the day's sales. Keyboard: focus + Enter/Space confirms. Desktop can keep a normal button.
 */
export function SwipeConfirm({
  label,
  onConfirm,
  loading,
  loadingLabel = "กำลังบันทึก…",
  disabled,
  className,
}: {
  label: string;
  onConfirm: () => void;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef(0);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const max = () => (track.current ? track.current.clientWidth - 52 : 0);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = e.clientX - x;
    setDragging(true);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (dragging) setX(Math.max(0, Math.min(max(), e.clientX - start.current)));
  };
  const up = () => {
    if (!dragging) return;
    setDragging(false);
    if (x >= max() * DONE_AT) {
      setX(max());
      haptic("success");
      onConfirm();
      window.setTimeout(() => setX(0), 900);
    } else setX(0);
  };
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === "Enter" || e.key === " ") && !disabled && !loading) {
      e.preventDefault();
      onConfirm();
    }
  };
  return (
    <div ref={track} className={cx("m-swipe", className)} data-disabled={disabled || undefined}>
      <span className="m-swipe-fill" style={{ width: x + 48 }} />
      <span className="m-swipe-label">{loading ? loadingLabel : label}</span>
      <button
        type="button"
        className="m-swipe-thumb"
        data-dragging={dragging || undefined}
        style={{ transform: `translateX(${x}px)` }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        aria-label={label}
        disabled={disabled}
      >
        {loading ? (
          <span className="m-spinner" style={{ ["--size" as string]: "20px" }} />
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        )}
      </button>
    </div>
  );
}

/* ─── Bell / attention ───────────────────────────────────────────────────── */
/**
 * Re-plays a one-shot class whenever `trigger` changes (e.g. the pending count goes up):
 * const cls = useReplay(count, "m-bell"); <BellIcon className={cls} />
 */
export function useReplay(trigger: unknown, className: string): string {
  const [on, setOn] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setOn(false);
    const id = requestAnimationFrame(() => setOn(true));
    const t = window.setTimeout(() => setOn(false), Math.max(800, motionMs("pop") * 2));
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, [trigger]);
  return on ? className : "";
}
