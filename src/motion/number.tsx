"use client";
import NumberFlow, { type Format } from "@number-flow/react";
import { useMemo } from "react";
import { motionEase, motionMs } from "./tokens";

export type NumberTickerProps = {
  value: number;
  /** Default "th-TH". */
  locale?: string;
  format?: Format;
  prefix?: string;
  suffix?: string;
  className?: string;
};

/** Totals, counts, stock: digits roll to the new value. Instant under reduced motion. */
export function NumberTicker({ value, locale = "th-TH", format, prefix, suffix, className }: NumberTickerProps) {
  const timing = useMemo(() => {
    const [a, b, c, d] = motionEase("out");
    return { duration: motionMs("slow"), easing: `cubic-bezier(${a}, ${b}, ${c}, ${d})` };
  }, []);
  return (
    <NumberFlow
      value={value}
      locales={locale}
      format={format}
      prefix={prefix}
      suffix={suffix}
      className={className}
      transformTiming={timing}
      spinTiming={timing}
      opacityTiming={{ duration: motionMs("fast"), easing: "ease-out" }}
      respectMotionPreference
    />
  );
}

/** Money in baht with 2 decimals, e.g. <MoneyTicker value={1250} /> → ฿1,250.00 */
export function MoneyTicker({ value, className, currency = "THB" }: { value: number; className?: string; currency?: string }) {
  return (
    <NumberTicker
      value={value}
      className={className}
      format={{ style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }}
    />
  );
}
