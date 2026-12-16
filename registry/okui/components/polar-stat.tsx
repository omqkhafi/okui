// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { useLocale } from "@/hooks/okui/use-messages";
import { chartLocale } from "@/lib/okui/chart-core";
import { usePrefersReducedMotion } from "@/lib/okui/chart-motion";
import { DURATION_MS, EASE_OUT } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

// The figure in the middle of a Radial Chart or a Ring Chart: a number whose digits roll when it
// changes, over its label. The rolling text is a copy of the one the Chart keeps; the two will be
// one when the charts share a single module.

// One character of a number that rolls when it changes: the old one slides up and out while the new
// one slides in from below, as the digits of a Countdown do. A character is known by its place from
// the end, so a value that gains a digit keeps the others where they are. Reduced motion replaces it
// at once.
const ROLL = {
  from: { transform: "translateY(70%)", opacity: 0 },
  to: { transform: "translateY(0%)", opacity: 1 },
  out: { transform: "translateY(-70%)", opacity: 0 },
} as const;

function RollCell({ char, reduced }: { char: string; reduced: boolean }) {
  const [shown, setShown] = React.useState<{ char: string; leaving: string | null; run: number }>({
    char,
    leaving: null,
    run: 0,
  });
  if (shown.char !== char) {
    setShown({ char, leaving: reduced ? null : shown.char, run: shown.run + 1 });
  }
  const entering = React.useRef<HTMLSpanElement>(null);
  const leaving = React.useRef<HTMLSpanElement>(null);
  const run = shown.run;
  const away = shown.leaving !== null;
  React.useEffect(() => {
    if (run === 0 || reduced) return;
    const options = {
      duration: DURATION_MS.menu,
      easing: `cubic-bezier(${EASE_OUT.join(",")})`,
      fill: "both" as const,
    };
    entering.current?.animate?.([ROLL.from, ROLL.to], options);
    const out = leaving.current?.animate?.([ROLL.to, ROLL.out], options);
    if (out)
      out.onfinish = () =>
        setShown((state) => (state.run === run ? { ...state, leaving: null } : state));
    else setShown((state) => (state.run === run ? { ...state, leaving: null } : state));
  }, [run, away, reduced]);
  return (
    <span className="relative inline-grid overflow-hidden text-center">
      {shown.leaving !== null ? (
        <span
          ref={leaving}
          aria-hidden="true"
          className="col-start-1 row-start-1 block whitespace-pre"
        >
          {shown.leaving}
        </span>
      ) : null}
      <span ref={entering} className="col-start-1 row-start-1 block whitespace-pre">
        {char}
      </span>
    </span>
  );
}

// A number inside a text: its digits and the separators between them.
const NUMBER_RUN = /[0-9٠-٩][0-9٠-٩.,٫٬]*/g;

/**
 * A text whose numbers roll when they change: each digit and separator of a number slides out as the
 * next one slides in. The words around the numbers stay as they are, in the direction of the page,
 * and a number is read left to right in either direction.
 */
function RollingText({ text, className }: { text: string; className?: string }) {
  const reduced = usePrefersReducedMotion();
  const parts: Array<{ text: string; number: boolean }> = [];
  let last = 0;
  for (const match of text.matchAll(NUMBER_RUN)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), number: false });
    parts.push({ text: match[0], number: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), number: false });
  const numbers = parts.filter((part) => part.number).length;
  let seen = 0;
  return (
    <span data-slot="chart-roll" className={cn("inline-flex", className)}>
      {parts.map((part, index) => {
        if (!part.number) {
          return (
            <span key={`t${index}`} className="whitespace-pre">
              {part.text}
            </span>
          );
        }
        const fromEnd = numbers - 1 - seen;
        seen += 1;
        const chars = [...part.text];
        return (
          <bdi key={`n${fromEnd}`} dir="ltr" className="inline-flex">
            {chars.map((char, at) => (
              <RollCell key={chars.length - at} char={char} reduced={reduced} />
            ))}
          </bdi>
        );
      })}
    </span>
  );
}

/** The number format of a figure: the options of `Intl.NumberFormat` that make sense in a chart. */
type ChartStatFlowFormat = {
  notation?: "standard" | "compact";
  compactDisplay?: "short" | "long";
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  minimumIntegerDigits?: number;
  minimumSignificantDigits?: number;
  maximumSignificantDigits?: number;
  style?: "decimal" | "percent" | "currency";
  currency?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code" | "name";
  unit?: string;
  unitDisplay?: "short" | "long" | "narrow";
};

const defaultChartStatFlowFormat: ChartStatFlowFormat = {
  notation: "standard",
  maximumFractionDigits: 0,
};

type ChartStatFlowProps = {
  value: number;
  label: string;
  formatOptions?: ChartStatFlowFormat;
  prefix?: string;
  suffix?: string;
  valueClassName?: string;
  /** The direction of the figure itself, when it is not the page's (a currency written in Arabic). */
  valueDir?: "ltr" | "rtl";
  labelClassName?: string;
  icon?: React.ReactNode;
  /** The language the number is written in. The language of the page by default. */
  locale?: string;
};

/**
 * A figure and its label, stacked: the figure's digits roll as it changes. The parent gives it the
 * alignment and the size.
 */
function ChartStatFlow({
  value,
  label,
  formatOptions = defaultChartStatFlowFormat,
  prefix,
  suffix,
  valueClassName = "text-2xl font-bold",
  valueDir,
  labelClassName = "text-xs",
  icon,
  locale,
}: ChartStatFlowProps) {
  const language = useLocale();
  const tag = locale ?? language;
  const text = React.useMemo(() => {
    const number = new Intl.NumberFormat(chartLocale(tag), formatOptions).format(value);
    return `${prefix ?? ""}${number}${suffix ?? ""}`;
  }, [tag, formatOptions, value, prefix, suffix]);

  return (
    <>
      {icon ? (
        <div className="mb-2 flex size-(--ok-control-2xl) items-center justify-center rounded-full bg-(--ok-fill-1)">
          {icon}
        </div>
      ) : null}
      <span
        data-slot="chart-stat-value"
        className={cn("text-foreground tabular-nums", valueClassName)}
        dir={valueDir}
      >
        <RollingText text={text} />
      </span>
      <span
        data-slot="chart-stat-label"
        className={cn("mt-0.5 text-(color:--chart-label,var(--muted-foreground))", labelClassName)}
      >
        {label}
      </span>
    </>
  );
}

export { ChartStatFlow, RollingText, defaultChartStatFlowFormat };
export type { ChartStatFlowFormat, ChartStatFlowProps };
