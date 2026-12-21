// SPDX-License-Identifier: Apache-2.0

import type * as React from "react";

import type { FieldVariant } from "@/hooks/okui/use-field-look";
import {
  BARE_CONTROL,
  controlSize,
  FIELD_BOX,
  fieldFocus,
  GROUP_BOX,
  type ControlSize,
} from "@/lib/okui/control";
import type { FieldSize } from "@/lib/okui/inset";
import { POPUP_LOOK } from "@/lib/okui/look-maps";
import { cn } from "@/lib/utils";

/** Shared OKUI visual look, sizing, and direction override props across text fields. */
export type FieldLookProps = {
  size?: FieldSize;
  variant?: FieldVariant;
  focusRing?: boolean;
  focusLine?: boolean;
  fullWidth?: boolean;
  alwaysLeft?: boolean;
};

/**
 * Shared native `<input>` contract for single-line string fields.
 *
 * - Preserves all standard native HTML `<input>` attributes and events, INCLUDING native `onSelect`,
 *   `id`, `name`, `disabled`, `required`, `readOnly`, `placeholder`, `autoComplete`, `autoCapitalize`,
 *   `autoCorrect`, `spellCheck`, `inputMode`, `enterKeyHint`, `pattern`, `minLength`, `maxLength`,
 *   `dir`, `form`, `tabIndex`, `aria-*`, `data-*`, `onChange`, `onBlur`, `onFocus`, `onKeyDown`,
 *   `onKeyUp`, `onPaste`.
 * - Omits `"type"` so specialized fields cannot accept incompatible HTML input types.
 * - Omits `"size"` (collides with `FieldSize`), `"prefix"` (legacy RDFa), and `"className"`
 *   (standardized to `string`).
 * - Narrows `value` and `defaultValue` to `string` while keeping controlled and uncontrolled parity.
 */
export type NativeTextFieldProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "type" | "size" | "prefix" | "value" | "defaultValue" | "className"
> &
  FieldLookProps & {
    ref?: React.Ref<HTMLInputElement>;
    className?: string;
    value?: string;
    defaultValue?: string;
    /** Called with the current string value whenever it changes. UI SDK may pass change details as a second argument. */
    onValueChange?: (value: string, details?: { reason?: string }) => void;
  };

/** Shared inline adornment props consumed by `AdornedFieldShell` and selectively picked by fields. */
export type InputAdornmentProps = {
  clearable?: boolean;
  icon?: React.ReactNode | false;
  loading?: boolean;
  shortcut?: string;
  /** Visual start adornment. */
  prefix?: React.ReactNode;
  /** Visual end adornment. */
  suffix?: React.ReactNode;
  affixConflict?: "shift" | "replace";
};

/** The resolved look a field draws: size, variant, focus marks and width. */
export type FieldLook = Pick<
  FieldLookProps,
  "size" | "variant" | "focusRing" | "focusLine" | "fullWidth"
>;

// The size of a field is the control bundle's, so an Input, a Button and a group sit level at every
// size: the height, the side padding and the text come from `--ok-control-<size>-*`.
export const INPUT_STEP: Record<FieldSize, ControlSize> = {
  xs: "xs",
  sm: "sm",
  default: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};

// Component tokens (rule 13). Each size points the Input's handles at the bundle of its control size,
// so the parts built inside the field (the icon slot, the clear button, the room kept for them) read
// one name and follow the size. They are set on the root a field draws, or on its wrapper.
//   --ok-input-px          the side padding of the size
//   --ok-input-gap         the gap between the parts of the field
//   --ok-input-icon        the box of an icon
//   --ok-input-clear       the box of the clear and open buttons, an icon and a gap and a half
//   --ok-input-affix-gap   the air between a prefix and the text
//   --ok-input-start       the measured width of the start edge: the icon and the prefix
//   --ok-input-suffix      the measured width of the suffix, and the air before it
//   --ok-input-ps, -pe     the padding the text keeps at its start and its end
export const INPUT_TOKENS: Record<FieldSize, string> = {
  xs: "[--ok-input-px:var(--ok-control-xs-px)] [--ok-input-gap:var(--ok-control-xs-gap)] [--ok-input-icon:var(--ok-control-xs-icon)] [--ok-input-affix-gap:var(--ok-space-stack-sm)] [--ok-input-clear:calc(var(--ok-input-icon)+var(--ok-input-gap)*1.5)]",
  sm: "[--ok-input-px:var(--ok-control-sm-px)] [--ok-input-gap:var(--ok-control-sm-gap)] [--ok-input-icon:var(--ok-control-sm-icon)] [--ok-input-affix-gap:var(--ok-space-stack-sm)] [--ok-input-clear:calc(var(--ok-input-icon)+var(--ok-input-gap)*1.5)]",
  default:
    "[--ok-input-px:var(--ok-control-md-px)] [--ok-input-gap:var(--ok-control-md-gap)] [--ok-input-icon:var(--ok-control-md-icon)] [--ok-input-affix-gap:var(--ok-space-stack-sm)] [--ok-input-clear:calc(var(--ok-input-icon)+var(--ok-input-gap)*1.5)]",
  lg: "[--ok-input-px:var(--ok-control-lg-px)] [--ok-input-gap:var(--ok-control-lg-gap)] [--ok-input-icon:var(--ok-control-lg-icon)] [--ok-input-affix-gap:var(--ok-space-stack-sm)] [--ok-input-clear:calc(var(--ok-input-icon)+var(--ok-input-gap)*1.5)]",
  xl: "[--ok-input-px:var(--ok-control-xl-px)] [--ok-input-gap:var(--ok-control-xl-gap)] [--ok-input-icon:var(--ok-control-xl-icon)] [--ok-input-affix-gap:var(--ok-space-stack-sm)] [--ok-input-clear:calc(var(--ok-input-icon)+var(--ok-input-gap)*1.5)]",
  "2xl":
    "[--ok-input-px:var(--ok-control-2xl-px)] [--ok-input-gap:var(--ok-control-2xl-gap)] [--ok-input-icon:var(--ok-control-2xl-icon)] [--ok-input-affix-gap:var(--ok-space-stack-sm)] [--ok-input-clear:calc(var(--ok-input-icon)+var(--ok-input-gap)*1.5)]",
};

// Where the text is below 16px it is 16px on a narrow screen, so a phone does not zoom in on focus.
export const INPUT_ZOOM: Record<FieldSize, string> = {
  xs: "max-md:text-base",
  sm: "max-md:text-base",
  default: "max-md:text-base",
  lg: "max-md:text-base",
  xl: "",
  "2xl": "",
};

const FILE = "file:me-2 file:border-0 file:bg-transparent file:text-sm file:font-medium";

// The X some browsers draw in a search field is never shown: a clear button is asked for, with
// `clearable` or `InputClear`, and then there is one, ours.
export const NO_NATIVE_CLEAR = "[&::-webkit-search-cancel-button]:appearance-none";

// A prefix or a suffix is as wide as its content, so the room for it is measured and kept in
// `--ok-start` and `--ok-suffix`. The padding of the text is two variables on the wrapper,
// `--ok-ps` and `--ok-pe`.
/** A sum of lengths, written as one `calc()`, or as the length itself when there is only one. */
export const sum = (...parts: (string | undefined)[]) => {
  const terms = parts.filter((part): part is string => part !== undefined);
  return terms.length === 1 ? terms[0]! : `calc(${terms.join(" + ")})`;
};

/** A key cap that is a combination is wider than a single key. */
export const KBD_WIDE_ROOM = "calc(var(--spacing) * 16)";
/** A shortcut with a modifier shows a longer key cap, like ⌘K or Ctrl+K. */
export const HAS_MODIFIER = /(^|\s)(mod|cmd|command|meta|ctrl|control|alt|option)\+/i;
/** What a field puts in each affix before it is measured, so the first paint is close. */
export const GUESS_START = "var(--ok-input-start-guess, 2.5rem)";
export const GUESS_SUFFIX = "2rem";

/** Whether an affix node is content the field should show. */
export const hasAffix = (node: React.ReactNode) =>
  node !== undefined && node !== null && node !== false;

// Text that is language follows what is typed. An address, a number or a code is not language:
// it reads left to right and stays at the left, in every page. `alwaysLeft` says so for any
// field, and `alwaysLeft={false}` lets one of these follow the language instead.
// Dates and times stay native, and so does anything else the browser draws itself.
const IDENTITY_TYPES = new Set(["email", "url", "tel", "number", "password"]);
const FREE_TYPES = new Set(["text", "search"]);
const IDENTITY_MODES = new Set(["numeric", "decimal", "tel", "email", "url"]);

/**
 * The `dir` a field takes from its type, input mode, autocomplete and `alwaysLeft`.
 */
export function directionOf(
  type: string,
  inputMode: string | undefined,
  autoComplete: string | undefined,
  alwaysLeft?: boolean,
): "auto" | "ltr" | undefined {
  if (alwaysLeft === true) return "ltr";
  if (alwaysLeft === false)
    return FREE_TYPES.has(type) || IDENTITY_TYPES.has(type) ? "auto" : undefined;
  if (IDENTITY_TYPES.has(type)) return "ltr";
  if (!FREE_TYPES.has(type)) return undefined;
  if ((inputMode && IDENTITY_MODES.has(inputMode)) || autoComplete?.includes("one-time-code")) {
    return "ltr";
  }
  return "auto";
}

/**
 * The classes of a field that is its own box: the surface, the size, the variant, the focus and the
 * width. An Input and an EmailInput share them, so the two look the same.
 */
export function fieldClass({
  size = "default",
  variant = "soft",
  focusRing = false,
  focusLine = false,
  fullWidth = false,
}: FieldLook) {
  const { height, px, text } = controlSize(INPUT_STEP[size]);
  return cn(
    FIELD_BOX[variant],
    "min-w-0 placeholder:text-muted-foreground",
    fullWidth ? "w-full" : "w-80",
    height,
    text,
    INPUT_ZOOM[size],
    // `bare` has no side padding; with the halo, `FIELD_FOCUS` gives it a box to draw on.
    variant === "soft" && px,
    FILE,
    fieldFocus("self", variant, { focusRing, focusLine }),
    NO_NATIVE_CLEAR,
  );
}

/**
 * The classes of a field inside an Input group: the group draws the box, the fill and the mark.
 * Every grouped field reads this so they sit alike at every size.
 */
export function groupedFieldClass(size: FieldSize = "default") {
  return cn(
    BARE_CONTROL,
    "h-full min-w-0 flex-1 px-(--ok-input-px) placeholder:text-muted-foreground",
    // A bare group has no side padding. The edge an addon sits against keeps its gap: that rule
    // names the addon too, so it is the more specific one.
    "group-data-[variant=bare]/input-group:px-0",
    NO_NATIVE_CLEAR,
    // Under 16px the text is 16px on a narrow screen, and the line is level with an Input's.
    size === "xs" || size === "sm" || size === "default" || size === "lg"
      ? "max-md:text-base"
      : undefined,
  );
}

/** The two looks of a field on the group that draws the fill. */
export const GROUP_VARIANT: Record<FieldVariant, string> = GROUP_BOX;

// The list is the lightest layer, as every floating list is: no edge, the float surface and the
// larger shadow, which `POPUP_LOOK` holds for every popup. Its rows are the row tokens, and the text
// of a row is the size's.
export const SUGGEST_POPUP = `ok-popup ok-text m-0 max-h-(--available-height) w-(--anchor-width) overflow-y-auto rounded-(--ok-radius-surface) p-1 text-popover-foreground forced-colors:border ${POPUP_LOOK.soft}`;

const SUGGEST_ROW: Record<FieldSize, string> = {
  xs: "min-h-(--ok-row-sm)",
  sm: "min-h-(--ok-row-md)",
  default: "min-h-(--ok-row-md)",
  lg: "min-h-(--ok-row-lg)",
  xl: "min-h-(--ok-row-lg)",
  "2xl": "min-h-(--ok-row-lg)",
};

/** The classes of one suggestion row, sized to the field. */
export function suggestItem(look: FieldLook) {
  const size = look.size ?? "default";
  return cn(
    "flex cursor-default items-center rounded-(--ok-radius-control) px-2.5 py-1.5 select-none data-highlighted:bg-(--ok-fill-2) data-highlighted:text-foreground",
    SUGGEST_ROW[size],
    controlSize(INPUT_STEP[size]).text,
  );
}

// A word is compared without case, without the marks above and below Arabic letters, and with the
// forms of alef and ya that are written for each other treated as one.
const fold = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();

/**
 * The suggestions that hold what is typed, those that start with it first, in the order given. The
 * one that is already the text is left out, and an empty text offers none unless `all` is set.
 */
export function matchSuggestions(
  text: string,
  list: readonly string[],
  limit: number,
  all: boolean,
): string[] {
  const query = fold(text.trim());
  const unique = [...new Set(list)];
  if (!query) return all ? unique.slice(0, limit) : [];
  const starts: string[] = [];
  const holds: string[] = [];
  for (const item of unique) {
    const folded = fold(item);
    if (folded === query) continue;
    if (folded.startsWith(query)) starts.push(item);
    else if (folded.includes(query)) holds.push(item);
  }
  return [...starts, ...holds].slice(0, limit);
}
