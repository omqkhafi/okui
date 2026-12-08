// SPDX-License-Identifier: Apache-2.0
//
// Turns what the browser knows about a control into OKUI's own words. The browser says what is
// wrong (`validity`) and in its own language; this file looks at the control to pick the variant
// and fill in the numbers, and the words come from `lib/okui/messages.ts`.
import type { ValidityKey } from "@ui-sdk/react/field";

import type { Locale, Messages } from "@/lib/okui/messages";

export type { ValidityKey };
export type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

// Several problems can hold at once; the one a person should fix first is shown.
const ORDER: readonly Exclude<ValidityKey, "customError">[] = [
  "valueMissing",
  "typeMismatch",
  "patternMismatch",
  "tooShort",
  "tooLong",
  "rangeUnderflow",
  "rangeOverflow",
  "stepMismatch",
  "badInput",
];

/** The control of a field: the first one that is invalid, else the first one there is. */
export function controlIn(root: ParentNode | null | undefined): Control | undefined {
  if (!root) return undefined;
  const controls = [
    ...root.querySelectorAll<Control>("input:not([type=hidden]), textarea, select"),
  ];
  return controls.find((control) => control.willValidate && !control.validity.valid) ?? controls[0];
}

/** The problem the browser finds in a control, or none. */
export function problemOf(control: Control | undefined): ValidityKey | undefined {
  if (!control) return undefined;
  return (
    ORDER.find((key) => control.validity[key]) ??
    (control.validity.customError ? "customError" : undefined)
  );
}

// Western digits in both languages, in the language of the page.
const tag = (locale: Locale) => `${locale}-u-nu-latn`;

function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(tag(locale), { maximumFractionDigits: 20 }).format(value);
}

// `min` and `max` are written in the format of the control (2025-03-01, 14:30). They are shown
// in the way people write that kind of value, in the language of the page.
function formatBound(value: string, type: string, locale: Locale): string {
  try {
    switch (type) {
      case "date":
        return new Intl.DateTimeFormat(tag(locale), {
          dateStyle: "long",
          timeZone: "UTC",
        }).format(new Date(`${value}T00:00:00Z`));
      case "month":
        return new Intl.DateTimeFormat(tag(locale), {
          year: "numeric",
          month: "long",
          timeZone: "UTC",
        }).format(new Date(`${value}-01T00:00:00Z`));
      case "time":
        return new Intl.DateTimeFormat(tag(locale), { timeStyle: "short", timeZone: "UTC" }).format(
          new Date(`1970-01-01T${value}Z`),
        );
      case "datetime-local":
        return new Intl.DateTimeFormat(tag(locale), {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "UTC",
        }).format(new Date(`${value}Z`));
      case "week":
        return value;
      default: {
        const number = Number(value);
        return Number.isFinite(number) ? formatNumber(number, locale) : value;
      }
    }
  } catch {
    return value;
  }
}

const decimals = (value: number) => (String(value).split(".")[1] ?? "").length;

// The two values on either side of the typed one that the step allows, as the browser would
// offer them. Only a number or a range has a step in numbers; for the rest, and when one of the
// two falls outside `min` and `max`, there is nothing to offer.
function nearestValues(control: HTMLInputElement): [number, number] | undefined {
  if (control.type !== "number" && control.type !== "range") return undefined;
  const step = control.step && control.step !== "any" ? Number(control.step) : 1;
  const min = control.min === "" ? undefined : Number(control.min);
  const max = control.max === "" ? undefined : Number(control.max);
  const base = min ?? (control.defaultValue === "" ? 0 : Number(control.defaultValue));
  const value = Number(control.value);
  if (![step, base, value].every(Number.isFinite) || step <= 0) return undefined;
  const places = Math.max(decimals(step), decimals(base));
  const round = (n: number) => Number(n.toFixed(places));
  const low = round(base + Math.floor((value - base) / step + 1e-9) * step);
  const high = round(low + step);
  if ((min !== undefined && low < min) || (max !== undefined && high > max)) return undefined;
  return [low, high];
}

// A group of checkboxes is required through one hidden input of its own; the radios of a group
// are inputs of their own, which all say `radio`.
function missingVariant(control: Control): keyof Messages["fieldErrors"]["valueMissing"] {
  if (control.localName === "select") return "select";
  switch ((control as HTMLInputElement).type) {
    case "checkbox":
      return control.matches("[data-slot=checkbox-group-input]") ? "checkboxGroup" : "checkbox";
    case "radio":
      return "radioGroup";
    case "file":
      return "file";
    default:
      return "text";
  }
}

/**
 * The words for one problem of one control, in the language of `messages`. Without a `problem`
 * it reads the one the control has now. Returns nothing when the control has none to report;
 * a message the page set with `setCustomValidity` is the person's own and is passed through.
 */
export function validityText(
  control: Control | undefined,
  problem: ValidityKey | undefined,
  messages: Messages,
  locale: Locale,
): string | undefined {
  if (!control) return undefined;
  const key = problem ?? problemOf(control);
  const words = messages.fieldErrors;
  const input = control as HTMLInputElement;
  switch (key) {
    case "valueMissing":
      return words.valueMissing[missingVariant(control)];
    case "typeMismatch":
      return input.type === "email"
        ? words.typeMismatch.email
        : input.type === "url"
          ? words.typeMismatch.url
          : words.typeMismatch.other;
    case "patternMismatch":
      return words.patternMismatch(control.title.trim() || undefined);
    case "tooShort":
      return words.tooShort(input.minLength);
    case "tooLong":
      return words.tooLong(input.maxLength);
    case "rangeUnderflow":
      return words.rangeUnderflow(formatBound(input.min, input.type, locale));
    case "rangeOverflow":
      return words.rangeOverflow(formatBound(input.max, input.type, locale));
    case "stepMismatch": {
      const near = nearestValues(input);
      return near
        ? words.stepMismatch(formatNumber(near[0], locale), formatNumber(near[1], locale))
        : words.stepMismatchFallback;
    }
    case "badInput":
      return input.type === "number" ? words.badInput.number : words.badInput.other;
    case "customError":
      return control.validationMessage || undefined;
    default:
      return undefined;
  }
}
