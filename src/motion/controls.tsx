"use client";
import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx";
import { haptic } from "./haptics";
import { TabIndicator } from "./tab-indicator";
import { Collapse } from "./collapse";

/* ─── Switch ─────────────────────────────────────────────────────────────── */
export type SwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: "md" | "sm";
  /** Accessible name when there is no visible label next to it. */
  label?: string;
  id?: string;
  className?: string;
};

/** On/off toggle: thumb glides with a soft spring, stretches while pressed, light haptic. */
export function Switch({ checked, onCheckedChange, disabled, size = "md", label, id, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      data-size={size}
      className={cx("m-switch", className)}
      onClick={() => {
        haptic("tap");
        onCheckedChange(!checked);
      }}
    >
      <span className="m-switch-thumb" />
    </button>
  );
}

/** Switch with its label and optional hint on one full-width row (settings lists). */
export function SwitchRow({
  label,
  description,
  className,
  ...sw
}: Omit<SwitchProps, "label" | "id"> & { label: ReactNode; description?: ReactNode }) {
  const id = useId();
  return (
    <div className={cx("m-switch-row", className)} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 48 }}>
      <label htmlFor={id} style={{ flex: 1, cursor: "pointer" }}>
        <span style={{ display: "block" }}>{label}</span>
        {description && <span style={{ display: "block", color: "var(--m-fg-muted)" }}>{description}</span>}
      </label>
      <Switch id={id} {...sw} />
    </div>
  );
}

/* ─── Checkbox ───────────────────────────────────────────────────────────── */
type ChoiceBase = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "checked"> & {
  label?: ReactNode;
  className?: string;
};

/** Checkbox: box fills, tick draws itself. `indeterminate` for "some selected". */
export function Checkbox({
  checked,
  onCheckedChange,
  indeterminate = false,
  label,
  className,
  ...rest
}: ChoiceBase & { checked: boolean; onCheckedChange: (checked: boolean) => void; indeterminate?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className={cx("m-choice", className)}>
      <input ref={ref} type="checkbox" checked={checked} onChange={(e) => onCheckedChange(e.target.checked)} {...rest} />
      <span className="m-check" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {indeterminate ? <path className="m-check-dash" d="M3.5 8h9" /> : <path className="m-check-tick" d="M3 8.5l3.2 3L13 4.5" />}
        </svg>
      </span>
      {label != null && <span>{label}</span>}
    </label>
  );
}

/* ─── Radio group ────────────────────────────────────────────────────────── */
export type ChoiceOption<V extends string> = { value: V; label: ReactNode; disabled?: boolean };

/** Radio list: the dot springs in. Vertical by default. */
export function RadioGroup<V extends string>({
  value,
  onValueChange,
  options,
  name,
  direction = "vertical",
  className,
  ariaLabel,
}: {
  value: V;
  onValueChange: (value: V) => void;
  options: ChoiceOption<V>[];
  name?: string;
  direction?: "vertical" | "horizontal";
  className?: string;
  ariaLabel?: string;
}) {
  const auto = useId();
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={className}
      style={{ display: "flex", flexDirection: direction === "vertical" ? "column" : "row", flexWrap: "wrap", columnGap: 20 }}
    >
      {options.map((o) => (
        <label key={o.value} className="m-choice">
          <input
            type="radio"
            name={name ?? auto}
            value={o.value}
            checked={value === o.value}
            disabled={o.disabled}
            onChange={() => onValueChange(o.value)}
          />
          <span className="m-radio" aria-hidden="true" />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

/* ─── Segmented control ──────────────────────────────────────────────────── */
/** iOS-style "pick one of 2–4" (e.g. วัน / สัปดาห์ / เดือน): the white pill slides to the choice. */
export function SegmentedControl<V extends string>({
  value,
  onValueChange,
  options,
  className,
  ariaLabel,
  fullWidth = false,
}: {
  value: V;
  onValueChange: (value: V) => void;
  options: ChoiceOption<V>[];
  className?: string;
  ariaLabel?: string;
  fullWidth?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={ariaLabel}
      className={cx("m-segmented", className)}
      style={fullWidth ? { display: "flex", width: "100%" } : undefined}
    >
      <TabIndicator containerRef={ref} activeKey={value} variant="pill" />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          disabled={o.disabled}
          data-tab-key={o.value}
          className="m-segment"
          onClick={() => {
            if (o.value !== value) haptic("tap");
            onValueChange(o.value);
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ─── Accordion ──────────────────────────────────────────────────────────── */
export function ChevronDown({ className }: { className?: string }) {
  return (
    <svg className={cx("m-rotate", className)} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** One expandable section: header row + content that grows to its natural height. */
export function AccordionItem({
  title,
  children,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  className,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const id = useId();
  return (
    <div className={className}>
      <button
        type="button"
        className="m-accordion-trigger"
        aria-expanded={open}
        aria-controls={id}
        data-open={open ? "true" : "false"}
        onClick={() => {
          setInner(!open);
          onOpenChange?.(!open);
        }}
      >
        <span>{title}</span>
        <ChevronDown />
      </button>
      <div id={id}>
        <Collapse open={open}>{children}</Collapse>
      </div>
    </div>
  );
}

/* ─── Progress & spinner ─────────────────────────────────────────────────── */
/** value 0–100; leave it out for "working…" (a solid bar sliding, no gradient). */
export function Progress({ value, className, label }: { value?: number; className?: string; label?: string }) {
  const indeterminate = value == null;
  const v = Math.min(100, Math.max(0, value ?? 0));
  return (
    <div
      className={cx("m-progress", className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : v}
      data-indeterminate={indeterminate ? "true" : "false"}
    >
      <div className="m-progress-bar" style={indeterminate ? undefined : { width: `${v}%` }} />
    </div>
  );
}

export function Spinner({ size = 20, className, label = "Loading" }: { size?: number; className?: string; label?: string }) {
  return <span className={cx("m-spinner", className)} role="status" aria-label={label} style={{ ["--size" as string]: `${size}px` }} />;
}

/* ─── Count badge ────────────────────────────────────────────────────────── */
/** Unread / waiting count. Bumps once when the number goes up. Hidden at 0. */
export function CountBadge({ count, max = 99, className }: { count: number; max?: number; className?: string }) {
  const prev = useRef(count);
  const [bump, setBump] = useState(false);
  useEffect(() => {
    if (count > prev.current) {
      setBump(false);
      requestAnimationFrame(() => setBump(true));
    }
    prev.current = count;
  }, [count]);
  if (count <= 0) return null;
  return (
    <span className={cx("m-count", className)} data-bump={bump ? "true" : "false"} onAnimationEnd={() => setBump(false)}>
      {count > max ? `${max}+` : count}
    </span>
  );
}

/* ─── Success check ──────────────────────────────────────────────────────── */
/** Circle then tick draw themselves — for "บันทึกแล้ว" screens. */
export function SuccessCheck({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <svg className={cx("m-success", className)} style={{ ["--size" as string]: `${size}px` }} viewBox="0 0 52 52" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="26" cy="26" r="24" />
      <path d="M15 27l7 7 15-16" />
    </svg>
  );
}

/* ─── Shake ──────────────────────────────────────────────────────────────── */
/**
 * Wrong input / blocked action: const [shakeClass, shake] = useShake();
 * <input className={shakeClass} /> … shake() (also gives an error haptic).
 */
export function useShake(): [string, () => void] {
  const [on, setOn] = useState(false);
  const shake = () => {
    haptic("error");
    setOn(false);
    requestAnimationFrame(() => {
      setOn(true);
      setTimeout(() => setOn(false), 400);
    });
  };
  return [on ? "m-shake" : "", shake];
}
