// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { Input, type InputProps } from "@/components/okui/input";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { AddIcon } from "@/lib/okui/icons/add";
import { MinusIcon } from "@/lib/okui/icons/minus";
import { endButtonsMargin, squareButtonStyle, startButtonsMargin } from "@/lib/okui/inset";
import {
  caretFromEnd,
  clampNumber,
  currencyOf,
  formatNumber,
  partsOf,
  significantAfter,
  stepNumber,
  textOf,
  valueOfParts,
  valueOfText,
} from "@/lib/okui/number";

type NumberInputProps = Omit<
  InputProps,
  | "type"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "name"
  | "min"
  | "max"
  | "step"
  | "characters"
  | "symbols"
  | "script"
  | "numerals"
  | "protocol"
  | "protocols"
  | "openProtocols"
  | "normalize"
  | "openable"
  | "onSearch"
  | "debounce"
  | "domains"
  | "addDomains"
  | "excludeDomains"
> & {
  /** The number, or `null` for none. Use it with `onValueChange` to hold it yourself. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called with the number as it is typed, `null` while there is none, and again if leaving the
   * field changes it (held to the limits, rounded). */
  onValueChange?: (value: number | null) => void;
  /** The lowest number. Leaving the field holds the number to it, unless `clamp` is off. */
  min?: number;
  /** The highest number. */
  max?: number;
  /** How much the arrow keys and the buttons add or take away. Page Up and Page Down take ten
   * steps, and an arrow with Shift too. */
  step?: number;
  /** Buttons inside the edges that take one step away (start) and add one (end). Holding one
   * repeats it. Off by default: the arrow keys work either way. */
  stepper?: boolean;
  /** Holds the number to `min` and `max` when the field is left. `false` leaves it and makes the
   * field invalid instead. On by default. */
  clamp?: boolean;
  /** The most digits after the point. Left out, a number takes as many as it holds. */
  decimals?: number;
  /** Whole numbers only: no point. The same as `decimals={0}`. */
  integer?: boolean;
  /** Whether a minus sign is taken. On unless `min` is above zero. */
  allowNegative?: boolean;
  /** Writes the thousands apart as they are typed, `1,234,567`. The value has no separators. On by
   * default. */
  grouping?: boolean;
  /** `currency` writes the symbol of `currency` beside the number, on the side the language writes
   * it, with the decimals of that currency. `percent` writes a `%` after it: 15 is 15%, not 0.15. */
  format?: "decimal" | "currency" | "percent";
  /** The ISO code of the currency for `format="currency"`: `"SAR"`. */
  currency?: string;
  /** A unit after the number: `kg`, `km`. It is for display and not part of the value. */
  unit?: React.ReactNode;
  /** Writes every decimal place there is room for when the field is left, so `2` is `2.00`. On for
   * `format="currency"`. */
  fixed?: boolean;
  /** The name the form sends the number under: the number alone, with no separators or symbol. */
  name?: string;
};

export type { NumberInputProps };

const has = (node: React.ReactNode) => node !== undefined && node !== null && node !== false;

// Holding a button repeats it: once at the press, then after a wait, quickly, until it lets go or
// there is nowhere left to go. A press by keyboard is one step, from the click.
function useRepeat(act: () => boolean) {
  const timers = React.useRef<{
    wait?: ReturnType<typeof setTimeout>;
    every?: ReturnType<typeof setInterval>;
  }>({});
  const latest = React.useRef(act);
  React.useEffect(() => {
    latest.current = act;
  });
  const stop = React.useCallback(() => {
    clearTimeout(timers.current.wait);
    clearInterval(timers.current.every);
  }, []);
  React.useEffect(() => stop, [stop]);
  return {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0) return;
      // The field keeps the focus.
      event.preventDefault();
      stop();
      if (!latest.current()) return;
      timers.current.wait = setTimeout(() => {
        timers.current.every = setInterval(() => {
          if (!latest.current()) stop();
        }, 70);
      }, 400);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: (event: React.MouseEvent) => {
      if (event.detail === 0) latest.current();
    },
  };
}

const BUTTON =
  "ok-press ok-focus-ring ok-hover pointer-events-auto inline-flex shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40";

/**
 * A number field. It is a text field that reads numbers, so it can write the thousands apart,
 * take the Arabic point, and hold the digits to what the number may have, which `type="number"`
 * does not. The value is a number, or `null`. The arrow keys step it, and `stepper` adds buttons.
 */
function NumberInput({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  stepper = false,
  clamp = true,
  decimals: given,
  integer = false,
  allowNegative,
  grouping = true,
  format = "decimal",
  currency = "SAR",
  unit,
  fixed,
  name,
  prefix,
  suffix,
  disabled,
  readOnly,
  size,
  onChange,
  onBlur,
  onKeyDown,
  className,
  ref,
  ...props
}: NumberInputProps) {
  const messages = useMessages();
  const locale = useLocale();
  const money = format === "currency" ? currencyOf(currency, locale) : null;
  // The symbol of a currency depends on the Intl data of the machine that writes it, and the
  // server's and the browser's differ (a newer browser has newer symbols). So the first paint, the
  // server's and the one that hydrates it, writes the ISO code, and the symbol replaces it once the
  // page is live.
  const live = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const decimals = integer ? 0 : (given ?? money?.decimals);
  const negative = allowNegative ?? (min === undefined || min < 0);
  const rules = React.useMemo(() => ({ decimals, negative }), [decimals, negative]);
  const pad = fixed ?? money !== null;
  const shape = { decimals, fixed: pad, grouping };

  const field = React.useRef<HTMLInputElement>(null);
  const composed = useComposedRefs(ref, field);
  const [text, setTextState] = React.useState(() =>
    formatNumber(value ?? defaultValue ?? null, shape),
  );
  // The text a handler reads is the latest one, which a repeating button needs between renders.
  const latest = React.useRef(text);
  const setText = (next: string) => {
    latest.current = next;
    setTextState(next);
  };
  const [, refresh] = React.useReducer((count: number) => count + 1, 0);
  const [problem, setProblem] = React.useState("");
  const number = valueOfText(text, rules);

  // A number held from outside is written when it is not the one in the field.
  React.useEffect(() => {
    if (value === undefined) return;
    if (valueOfText(latest.current, rules) !== value) {
      latest.current = formatNumber(value, { decimals, fixed: pad, grouping });
      setTextState(latest.current);
    }
  }, [value, rules, decimals, pad, grouping]);

  // The caret stays with the digit it was at, whatever the separators put in front of it.
  const caret = React.useRef<number | null>(null);
  React.useLayoutEffect(() => {
    const input = field.current;
    if (caret.current !== null && input && document.activeElement === input) {
      input.setSelectionRange(caret.current, caret.current);
    }
    caret.current = null;
  });

  const change = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    const input = event.currentTarget;
    const raw = input.value;
    const at = input.selectionStart ?? raw.length;
    const parts = partsOf(raw, rules);
    const display = textOf(parts, grouping);
    const next = valueOfParts(parts);
    const before = valueOfText(latest.current, rules);
    caret.current = caretFromEnd(display, significantAfter(raw, at));
    // A key that is not taken changes nothing here, but the field still has to be put back.
    if (display === latest.current) refresh();
    else setText(display);
    if (next !== before) onValueChange?.(next);
    if (problem) {
      setProblem("");
      input.setCustomValidity("");
    }
  };

  // Leaving the field: a number is held to its limits and written whole, and what is not a number
  // yet (`-`, `.`) is cleared.
  const finish = (input: HTMLInputElement) => {
    const current = valueOfText(latest.current, rules);
    if (current === null) {
      if (latest.current !== "") setText("");
      input.setCustomValidity("");
      setProblem("");
      return;
    }
    let next = clamp ? clampNumber(current, min, max) : current;
    if (decimals !== undefined) next = Number(next.toFixed(decimals));
    setText(formatNumber(next, shape));
    if (next !== current) onValueChange?.(next);
    const outside = (min !== undefined && next < min) || (max !== undefined && next > max);
    const message = outside ? messages.numberRange(min?.toString(), max?.toString()) : "";
    input.setCustomValidity(message);
    setProblem(message);
  };

  const stepBy = (direction: 1 | -1, times = 1): boolean => {
    const current = valueOfText(latest.current, rules);
    const next = stepNumber(current, direction, step, { min, max, times });
    if (next === current) return false;
    setText(formatNumber(next, shape));
    onValueChange?.(next);
    setProblem("");
    field.current?.setCustomValidity("");
    return true;
  };
  const less = useRepeat(() => stepBy(-1));
  const more = useRepeat(() => stepBy(1));

  const inactive = Boolean(disabled || readOnly);
  const atMin = number !== null && min !== undefined && number <= min;
  const atMax = number !== null && max !== undefined && number >= max;

  const minus = stepper ? (
    <button
      type="button"
      tabIndex={-1}
      aria-label={messages.decrease}
      disabled={inactive || atMin}
      style={{ ...squareButtonStyle(size), ...startButtonsMargin(size) }}
      className={BUTTON}
      {...less}
    >
      <Icon icon={MinusIcon} className="size-4" />
    </button>
  ) : null;
  const plus = stepper ? (
    <button
      type="button"
      tabIndex={-1}
      aria-label={messages.increase}
      disabled={inactive || atMax}
      style={{ ...squareButtonStyle(size), ...endButtonsMargin(size) }}
      className={BUTTON}
      {...more}
    >
      <Icon icon={AddIcon} className="size-4" />
    </button>
  ) : null;

  const symbol = money ? (live ? money.symbol : currency) : undefined;
  const before = money?.before ?? false;
  const start =
    minus || (symbol && before) || has(prefix) ? (
      <span className="flex items-center gap-1.5">
        {minus}
        {symbol && before ? <span>{symbol}</span> : null}
        {has(prefix) ? <span>{prefix}</span> : null}
      </span>
    ) : undefined;
  const end =
    plus || has(suffix) || has(unit) || format === "percent" || (symbol && !before) ? (
      <span className="flex items-center gap-1.5">
        {has(suffix) ? <span>{suffix}</span> : null}
        {has(unit) ? <span>{unit}</span> : null}
        {format === "percent" ? <span>%</span> : null}
        {symbol && !before ? <span>{symbol}</span> : null}
        {plus}
      </span>
    ) : undefined;

  return (
    <>
      <span
        className="contents"
        // Before the button is measured, the room for it is its width, less what it gives back.
        style={
          { "--ok-start-guess": stepper && !start ? "1.1rem" : undefined } as React.CSSProperties
        }
      >
        <Input
          ref={composed}
          type="text"
          inputMode={decimals === 0 ? "numeric" : "decimal"}
          autoComplete="off"
          alwaysLeft
          size={size}
          role="spinbutton"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={number ?? undefined}
          aria-valuetext={text || undefined}
          aria-invalid={props["aria-invalid"] ?? (problem ? true : undefined)}
          disabled={disabled}
          readOnly={readOnly}
          value={text}
          onChange={change}
          onBlur={(event) => {
            onBlur?.(event);
            finish(event.currentTarget);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || inactive || event.nativeEvent.isComposing) return;
            if (event.key === "Enter") finish(event.currentTarget);
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              stepBy(event.key === "ArrowUp" ? 1 : -1, event.shiftKey ? 10 : 1);
            } else if (event.key === "PageUp" || event.key === "PageDown") {
              event.preventDefault();
              stepBy(event.key === "PageUp" ? 1 : -1, 10);
            }
          }}
          prefix={start}
          suffix={end}
          // Between two buttons the number sits in the middle.
          className={stepper ? ["text-center", className].filter(Boolean).join(" ") : className}
          {...props}
        />
      </span>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={number === null ? "" : String(number)}
          disabled={disabled}
        />
      ) : null}
    </>
  );
}

export { NumberInput };
