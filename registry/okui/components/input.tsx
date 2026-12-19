// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui input and input-group components.
//
// MIT License
//
// Copyright (c) 2023 shadcn
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
"use client";

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@ui-sdk/react/autocomplete";
import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import {
  Input as InputPrimitive,
  InputClear as InputClearPrimitive,
  InputGroup as InputGroupPrimitive,
} from "@ui-sdk/react/input";
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { createTokenInputController, toLabel } from "@ui-sdk/react/token-input";
import { createTriggerMenuController } from "@ui-sdk/react/trigger-menu";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import type {
  FieldTrigger,
  FieldTriggerLoader,
  FieldTriggerOption,
  FieldTriggerProps,
  TriggerMenuData,
} from "@/components/okui/field-triggers";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { POPUP_LOOK } from "@/lib/okui/look-maps";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  BARE_CONTROL,
  controlSize,
  FIELD_BOX,
  fieldFocus,
  GROUP_BOX,
  type ControlSize,
} from "@/lib/okui/control";
import type { Numerals } from "@/lib/okui/digits";
import { useFeedback } from "@/lib/okui/feedback";
import { CloseIcon } from "@/lib/okui/icons/close";
import { ExternalLinkIcon } from "@/lib/okui/icons/external-link";
import { LinkIcon } from "@/lib/okui/icons/link";
import { SearchIcon } from "@/lib/okui/icons/search";
import { useTextRules, type Characters, type Script } from "@/lib/okui/text-rules";
import {
  completeUrl,
  defaultProtocol,
  OPENABLE_PROTOCOLS,
  protocolOf,
  resolveProtocols,
  urlProblem,
  type ProtocolSet,
} from "@/lib/okui/url";
import {
  fromMentionValue,
  parseMentions,
  serializeMentions,
  toMentionValue,
  type Mention,
  type MentionValue,
} from "@/lib/okui/mentions";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// The list and the token editor load when a field first has `triggers`, so a plain Input carries
// none of that.
const TriggeredInput = React.lazy(() =>
  import("@/components/okui/field-triggers").then((module) => ({
    default: module.TriggeredInput,
  })),
);

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type Variant = FieldVariant;

// An Input is flat, in the two looks of every text field (lib/okui/control.ts). `soft` is a fill with
// no edge, one step deeper under the pointer. `bare` is the text alone, with no edge, fill, radius or
// inline padding, for a container that draws its own. Both show a mark on keyboard focus: a thin ring
// set off the fill, or a line under the text. `focusRing` does not turn it on or off; it adds the soft
// halo around it, and is off by default.

// The size of a field is the control bundle's, so an Input, a Button and a group sit level at every
// size: the height, the side padding and the text come from `--ok-control-<size>-*`.
const STEP: Record<Size, ControlSize> = {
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
const TOKENS: Record<Size, string> = {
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
const ZOOM: Record<Size, string> = {
  xs: "max-md:text-base",
  sm: "max-md:text-base",
  default: "max-md:text-base",
  lg: "max-md:text-base",
  xl: "",
  "2xl": "",
};

// Text that is language follows what is typed. An address, a number or a code is not language:
// it reads left to right and stays at the left, in every page. `alwaysLeft` says so for any
// field, and `alwaysLeft={false}` lets one of these follow the language instead.
// Dates and times stay native, and so does anything else the browser draws itself.
const IDENTITY_TYPES = new Set(["email", "url", "tel", "number", "password"]);
const FREE_TYPES = new Set(["text", "search"]);
const IDENTITY_MODES = new Set(["numeric", "decimal", "tel", "email", "url"]);

function directionOf(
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

// `prefix` is a native attribute (RDFa) that no one uses on a field, and here it is content.
type InputProps = Omit<
  React.ComponentProps<typeof InputPrimitive>,
  "className" | "size" | "prefix" | "onSelect"
> & {
  className?: string;
  /** The size of a control: height, padding and text from the control bundle, so it lines up with a
   * Button of the same size. `xs` 24px, `sm` 28, `default` 32, `lg` 36, `xl` 40, `2xl` 48. */
  size?: Size;
  /** How the field looks: `soft` (default), a fill with no edge, or `bare`, with no box at all. */
  variant?: Variant;
  /** Adds the soft halo around the keyboard focus mark, which is always drawn. Off by default for
   * every variant, on every field; a `FieldLookProvider` can turn it on for a whole tree. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. A bare field shows nothing but the caret without it, so use it unless the place itself
   * shows that the text is editable. It means nothing on `soft`, which always draws its mark. */
  focusLine?: boolean;
  /** Keeps the field reading left to right and at the left, whatever the language of the page or of
   * what is typed. It is on without being asked for `email`, `url`, `tel`, `number` and
   * `password`, and for a code (`inputMode="numeric"` or `autoComplete="one-time-code"`), which are
   * not language. Turn it on for any other field, such as a username; `false` lets one of those
   * follow the language instead. An email field with suggestions is always at the left. */
  alwaysLeft?: boolean;
  /** For `type="url"`: the protocol written in front of a link that has none once the person leaves
   * the field, so `example.com` is held as `https://example.com`. Any name, like `"redis"`. `false`
   * writes none. Left out, it is `https` when the field accepts it, else `http`, else none, so a
   * database field does not guess one. With a `prefix` nothing is written, because the prefix is
   * the start of the link. */
  protocol?: string | false;
  /** For `type="url"`: the protocols the field accepts, `["https", "http"]` unless it is told
   * others, or the name of a list: `"web"`, or `"database"` for postgres, mysql, mongodb, redis and
   * the like. Anything else (`javascript:`, `ftp://`) makes the field invalid when it is left. */
  protocols?: readonly string[] | ProtocolSet;
  /** For `type="url"`: the protocols the button of `openable` opens, `https`, `http`, `mailto` and
   * `tel` unless it is told others. A database link is for a client, not for a tab, so it gets
   * no button. */
  openProtocols?: readonly string[];
  /** For `type="url"`: trims the link and writes its protocol and host in lower case when the
   * field is left. On by default; `false` leaves what was typed. */
  normalize?: boolean;
  /** For `type="url"`: a button at the end that opens the link in a new tab, once it is a link the
   * field accepts. Off by default. */
  openable?: boolean;
  /** Shows a button that clears the field, once it has text. Off by default. */
  clearable?: boolean;
  /** For an email field (`type="email"`, `autoComplete="email"`, or a name that is just "Email"):
   * the providers offered after the @, in place of the common ones. Empty turns suggestions off. */
  domains?: readonly string[];
  /** Content inside the end edge, after the text: a unit, a currency, a domain. It is for display
   * and is not part of the value. On an email field a *string* is another thing: a fixed ending,
   * like `"@sac.com.sa"`, shown after what is typed, where only the first part is typed and the
   * value is the whole address. An @ typed or pasted takes that ending away, for an address on
   * another domain. */
  suffix?: React.ReactNode;
  /** Content inside the start edge, before the text: `+966`, `https://`, a currency sign. For
   * display, not part of the value. Not for an email field. */
  prefix?: React.ReactNode;
  /** What happens when `prefix` or `suffix` meets something the field already puts at that edge:
   * `shift` (default) keeps both, side by side, and moves the text over; `replace` lets the
   * prefix take the place of the icon and the suffix the place of the key cap. A spinner and a
   * clear button always stay, because they show a state and do a job. */
  affixConflict?: "shift" | "replace";
  /** Providers offered before the ones in `domains` (the common ones, if it is left out). */
  addDomains?: readonly string[];
  /** Providers left out of the list, whether they came from `domains`, `addDomains` or the
   * common ones. */
  excludeDomains?: readonly string[];
  /** For a text or search field: words offered below it as the person types, narrowed to those that
   * contain what was typed, the ones that start with it first. Choosing one fills the field, and
   * anything else typed is still the value. An email field has its own, `domains`. It takes an
   * `icon` (a search field has its magnifier) and none of the other adornments. */
  suggestions?: readonly string[];
  /** With `suggestions`: offers them as soon as the field has focus, before anything is typed. Off
   * by default, so the list waits for the first letter. */
  suggestionsOnFocus?: boolean;
  /** With `suggestions`: the most that are offered at once. 8 by default. */
  maxSuggestions?: number;
  /** With `suggestions`: writes the rest of the first suggestion that starts with the text after
   * the caret, in a muted color, as an editor does. Tab (or the arrow key that goes on in the
   * language of the text) takes it. Off by default. */
  predict?: boolean;
  /** Fills the width of its container. Left out, it is `20rem` wide. */
  fullWidth?: boolean;
  /** Which kinds of character the field takes: `any` (default), `letters`, `digits` or
   * `alphanumeric`. It holds typed and pasted text to it, for text, search, tel, url and password. */
  characters?: Characters;
  /** Symbols, punctuation and spaces: `true` takes them all, a string takes only those
   * characters. By default `any` takes them all and the other sets take none. */
  symbols?: boolean | string;
  /** Limits letters to one writing system or to several. Digits and symbols are not limited. */
  script?: Script | Script[];
  /** Writes every digit typed or pasted in one numeral system. `latin` is the Western 0-9, and it
   * is the default for `type="tel"`; `false` turns that off. */
  numerals?: Numerals | false;
  /** An icon inside the start edge, for a text field of any kind. A search field has a magnifier
   * unless it is `false`. It reads as decoration, and as a button that searches when `onSearch`
   * is set. Not for an email field. */
  icon?: React.ReactNode | false;
  /** Shows a spinner in place of the icon and marks the field busy. Set it (even to `false`) and the
   * room for the icon is kept, so the text does not move when it starts or stops. */
  loading?: boolean;
  /** A key that focuses the field from anywhere on the page, like `"/"` or `"mod+k"` (`mod` is
   * Command on a Mac and Control elsewhere). A key cap shows it while the field is empty and not
   * focused. A key with no modifier is ignored while another field has focus. */
  shortcut?: string;
  /** For `type="search"`: called with the trimmed text on Enter, on a press of the icon, and, with
   * `debounce`, after typing pauses. Clearing the field calls it with an empty string. */
  onSearch?: (query: string) => void;
  /** For `type="search"`: milliseconds of quiet after typing before `onSearch` is called. Left
   * out, `onSearch` is called only on Enter and on the icon. */
  debounce?: number;
} & Omit<
    FieldTriggerProps,
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "variant"
    | "focusRing"
    | "focusLine"
    | "size"
    | "fullWidth"
  >;

export type { Characters, Numerals, Script };

type FieldTriggerKey = Exclude<
  keyof FieldTriggerProps,
  "variant" | "focusRing" | "focusLine" | "size" | "fullWidth"
>;

// What only an adorned field takes; the control of a group does not.
type AdornProps =
  | "icon"
  | "loading"
  | "shortcut"
  | "onSearch"
  | "debounce"
  | "prefix"
  | "suffix"
  | "affixConflict"
  | "protocol"
  | "protocols"
  | "openProtocols"
  | "normalize"
  | "openable";

// The types a rule can hold. An email, a number, a date or a time is not free text.
const RULED_TYPES = new Set(["text", "search", "tel", "url", "password"]);

// The input itself, without the edge, shared by Input and the control of a group.
function InputControl({
  type = "text",
  dir,
  inputMode,
  autoComplete,
  alwaysLeft,
  enterKeyHint,
  characters,
  symbols,
  script,
  numerals = type === "tel" ? "latin" : undefined,
  ref,
  className,
  ...props
}: Omit<
  InputProps,
  "size" | "variant" | "focusRing" | "focusLine" | "fullWidth" | AdornProps | FieldTriggerKey
>) {
  const rules = useTextRules(
    { characters, symbols, script, numerals: numerals || undefined },
    RULED_TYPES.has(type),
  );
  const composed = useComposedRefs(ref, warnWhenUnnamed, rules);
  // Digits only is a number pad on a phone, and it reads left to right.
  inputMode ??= characters === "digits" && RULED_TYPES.has(type) ? "numeric" : undefined;
  const direction = dir ?? directionOf(type, inputMode, autoComplete, alwaysLeft);
  return (
    <InputPrimitive
      ref={composed}
      type={type}
      dir={direction}
      data-ok-ltr={direction === "ltr" ? "" : undefined}
      inputMode={inputMode}
      autoComplete={autoComplete}
      // A search field's Enter key reads "Search" on a phone keyboard.
      enterKeyHint={enterKeyHint ?? (type === "search" ? "search" : undefined)}
      // Safari paints a search field with its own border and fill and ignores ours, unless the
      // native appearance is taken off.
      // Empty, a field that follows what is typed has nothing to follow, and the browser reads that
      // as left to right. It follows the page until there is text.
      className={cn(
        type === "search" && "appearance-none",
        direction === "auto" && "not-data-filled:[direction:inherit]",
        className,
      )}
      {...props}
    />
  );
}

const FILE = "file:me-2 file:border-0 file:bg-transparent file:text-sm file:font-medium";

// A prefix or a suffix is as wide as its content, so the room for it is measured and kept in
// `--ok-start` and `--ok-suffix`. The padding of the text is two variables on the wrapper,
// `--ok-ps` and `--ok-pe`.
// A sum of lengths, written as one `calc()`, or as the length itself when there is only one.
const sum = (...parts: (string | undefined)[]) => {
  const terms = parts.filter((part): part is string => part !== undefined);
  return terms.length === 1 ? terms[0]! : `calc(${terms.join(" + ")})`;
};
// A key cap that is a combination is wider than a single key.
const KBD_WIDE_ROOM = "calc(var(--spacing) * 16)";
// A shortcut with a modifier shows a longer key cap, like ⌘K or Ctrl+K.
const HAS_MODIFIER = /(^|\s)(mod|cmd|command|meta|ctrl|control|alt|option)\+/i;
// What a field puts in each affix before it is measured, so the first paint is close.
// A field that knows its prefix better (a phone field, whose code button has a known width) sets
// `--ok-input-start-guess` on an element above it.
const GUESS_START = "var(--ok-input-start-guess, 2.5rem)";
const GUESS_SUFFIX = "2rem";

type FieldLook = Pick<InputProps, "size" | "variant" | "focusRing" | "focusLine" | "fullWidth">;

// The list is the lightest layer, as every floating list is: no edge, the float surface and the
// larger shadow, which `POPUP_LOOK` holds for every popup. Its rows are the row tokens, and the text
// of a row is the size's.
const SUGGEST_POPUP = `ok-popup ok-text m-0 max-h-(--available-height) w-(--anchor-width) overflow-y-auto rounded-(--ok-radius-surface) p-1 text-popover-foreground forced-colors:border ${POPUP_LOOK.soft}`;
const SUGGEST_ROW: Record<Size, string> = {
  xs: "min-h-(--ok-row-sm)",
  sm: "min-h-(--ok-row-md)",
  default: "min-h-(--ok-row-md)",
  lg: "min-h-(--ok-row-lg)",
  xl: "min-h-(--ok-row-lg)",
  "2xl": "min-h-(--ok-row-lg)",
};

function suggestItem(look: FieldLook) {
  const size = look.size ?? "default";
  return cn(
    "flex cursor-default items-center rounded-(--ok-radius-control) px-2.5 py-1.5 select-none data-highlighted:bg-(--ok-fill-2) data-highlighted:text-foreground",
    SUGGEST_ROW[size],
    controlSize(STEP[size]).text,
  );
}

// The X some browsers draw in a search field is never shown: a clear button is asked for, with
// `clearable` or `InputClear`, and then there is one, ours.
const NO_NATIVE_CLEAR = "[&::-webkit-search-cancel-button]:appearance-none";

// The classes of a field that is its own box: the surface, the size, the variant, the focus and the
// width. An Input and the email field share them, so the two look the same.
function fieldClass({
  size = "default",
  variant = "soft",
  focusRing = false,
  focusLine = false,
  fullWidth = false,
}: FieldLook) {
  const { height, px, text } = controlSize(STEP[size]);
  return cn(
    FIELD_BOX[variant],
    "min-w-0 placeholder:text-muted-foreground",
    fullWidth ? "w-full" : "w-80",
    height,
    text,
    ZOOM[size],
    // `bare` has no side padding; with the halo, `FIELD_FOCUS` gives it a box to draw on.
    variant === "soft" && px,
    FILE,
    fieldFocus("self", variant, { focusRing, focusLine }),
    NO_NATIVE_CLEAR,
  );
}

// An email field is told by its type, by `autoComplete="email"`, or by a name that is just the
// word: "Email", "E-mail" or its Arabic. A name that only mentions it, like "Email subject", is not.
const EMAIL_NAME = /^\s*(e-?mail( address)?|البريد( ال[إا]لكتروني)?|بريد [إا]لكتروني)\s*$/i;

function isEmailField(props: {
  type?: string;
  autoComplete?: string;
  "aria-label"?: string;
}): boolean {
  if (props.type !== undefined && props.type !== "text") return props.type === "email";
  return (
    props.autoComplete === "email" ||
    (typeof props["aria-label"] === "string" && EMAIL_NAME.test(props["aria-label"]))
  );
}

// What runs a search: the text is read when the call is made, so a rule that fixed it on the way in
// is already in it. A pending call is dropped when another one is made, and when the field goes.
function useSearch(
  onSearch: ((query: string) => void) | undefined,
  delay: number | undefined,
  field: React.RefObject<HTMLInputElement | null>,
) {
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = React.useRef(onSearch);
  React.useEffect(() => {
    latest.current = onSearch;
  });
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const run = React.useCallback(
    (text?: string) => {
      clearTimeout(timer.current);
      latest.current?.((text ?? field.current?.value ?? "").trim());
    },
    [field],
  );
  // Called as the text changes. An empty field is searched at once, so results reset right away.
  const changed = React.useCallback(
    (text: string) => {
      if (!latest.current || !delay || delay <= 0) return;
      clearTimeout(timer.current);
      if (text === "") run("");
      else timer.current = setTimeout(run, delay);
    },
    [delay, run],
  );
  return { run, changed };
}

// The width of an element, kept up to date as its content changes. Zero until it is measured.
function useWidth(ref: React.RefObject<HTMLElement | null>, active: boolean): number {
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!active || !element || typeof ResizeObserver === "undefined") return;
    // Measured at once, before the first paint, so the field does not draw with a guess and then
    // move; the observer keeps it right as the content changes.
    setWidth(element.offsetWidth);
    const watch = new ResizeObserver(() => setWidth(element.offsetWidth));
    watch.observe(element);
    return () => watch.disconnect();
  }, [ref, active]);
  return active ? width : 0;
}

// A field with something beside its text: a clear button, an icon, a spinner, a key cap, a prefix or
// a suffix. They sit inside the edges of the field, in a group the buttons belong to. A field with
// `dir="auto"` takes the direction of what is typed, and its own start and end flip with it. The
// adornments follow: the wrapper takes the direction the field has, so they and the room kept for
// them are always on the same side as the text.
function AdornedField({
  size = "default",
  variant = "soft",
  focusRing = false,
  focusLine = false,
  clearable = false,
  fullWidth = false,
  icon,
  loading,
  shortcut,
  prefix,
  suffix,
  affixConflict = "shift",
  onSearch,
  debounce,
  protocol: givenProtocol,
  protocols: givenProtocols,
  openProtocols = OPENABLE_PROTOCOLS,
  normalize = true,
  openable = false,
  className,
  ref,
  onValueChange,
  onKeyDown,
  onBlur,
  ...props
}: Omit<InputProps, "domains" | "addDomains" | "excludeDomains" | FieldTriggerKey>) {
  const messages = useMessages();
  const emit = useFeedback();
  const wrapper = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLInputElement>(null);
  const startBox = React.useRef<HTMLDivElement>(null);
  const suffixBox = React.useRef<HTMLSpanElement>(null);
  const composed = useComposedRefs(ref, field);
  const isSearch = props.type === "search";
  const search = useSearch(isSearch ? onSearch : undefined, debounce, field);
  // The keys are the UI SDK's: it pauses them while a modal is open, matches a letter by its key on
  // a keyboard that types another script, and formats the key cap for the platform and the page.
  useShortcut(
    shortcut ?? null,
    () => {
      field.current?.focus();
      field.current?.select();
    },
    { description: typeof props["aria-label"] === "string" ? props["aria-label"] : undefined },
  );
  const hint = useShortcutHint(shortcut ?? "");

  const follow = React.useCallback(() => {
    const box = wrapper.current;
    const input = field.current;
    if (box && input) box.dir = getComputedStyle(input).direction;
  }, []);
  React.useLayoutEffect(follow);

  const hasPrefix = hasAffix(prefix);
  const hasSuffix = hasAffix(suffix);
  const replace = affixConflict === "replace";

  // A link field: what is typed is completed and checked when the person leaves it.
  const isUrl = props.type === "url";
  const protocols = resolveProtocols(givenProtocols);
  // The browser reads `type="url"` as a web link, and refuses what it does not, like a connection
  // string with several hosts. A field for more than the web is a text field for a link.
  const webOnly = protocols.every((one) => ["https", "http"].includes(one.toLowerCase()));
  const protocol = givenProtocol ?? defaultProtocol(protocols);
  const [invalid, setInvalid] = React.useState(false);
  const [typed, setTyped] = React.useState(String(props.value ?? props.defaultValue ?? ""));
  const current = props.value !== undefined ? String(props.value) : typed;
  // A prefix is the start of the link, so the link is whole only with it.
  const prefixText = typeof prefix === "string" ? prefix : "";
  const whole = (text: string) =>
    hasPrefix ? prefixText + text : completeUrl(text, { protocol, normalize });
  const target = whole(current);
  const kind = protocolOf(target);
  const openHref =
    isUrl &&
    openable &&
    urlProblem(target, protocols) === null &&
    kind !== null &&
    openProtocols.map((one) => one.toLowerCase()).includes(kind)
      ? target
      : undefined;
  const leave = (input: HTMLInputElement) => {
    const text = input.value;
    const done = hasPrefix ? (normalize ? text.trim() : text) : whole(text);
    if (done !== text) {
      // Written as the browser would write it, so the field and whoever listens both see it.
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      set?.call(input, done);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const problem =
      done.trim() === "" ? null : urlProblem(hasPrefix ? prefixText + done : done, protocols);
    setInvalid(problem !== null);
    input.setCustomValidity(problem === null ? "" : messages.invalidUrl);
  };

  // The start edge: the icon you gave, the magnifier of a search field, or a spinner, then the
  // prefix. With `replace` the prefix takes the icon's place, and a spinner still shows.
  const given =
    icon === false
      ? null
      : (icon ?? (isSearch ? <Icon icon={SearchIcon} /> : isUrl ? <Icon icon={LinkIcon} /> : null));
  const shown = replace && hasPrefix ? null : given;
  // With no icon, a spinner has no room of its own until it runs: the field is as plain as one with
  // no `loading` at all, and when it starts the text moves over and the spinner fades in.
  const bare = shown === null && loading !== undefined;
  const hasSlot = shown !== null || loading !== undefined;
  const holds = shown !== null || loading === true;
  const hasStart = hasSlot || hasPrefix;
  // The padding moves smoothly when something is added or taken away, but not as the field is first
  // drawn: it is already where it belongs.
  const [settled, setSettled] = React.useState(false);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const startWidth = useWidth(startBox, hasPrefix);
  const suffixWidth = useWidth(suffixBox, hasSuffix);

  const slot =
    "flex size-(--ok-input-icon) shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-full";
  let lead: React.ReactNode = null;
  if (bare) {
    lead = (
      <span
        aria-hidden
        className={cn(
          slot,
          "overflow-hidden transition-[max-width,opacity,margin] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
          loading
            ? "max-w-(--ok-input-icon) opacity-100"
            : "me-[calc(var(--ok-input-gap)*-1)] max-w-0 opacity-0",
        )}
      >
        <Loader
          aria-hidden
          size="sm"
          className="size-full [--ok-loader-size:var(--ok-input-icon)]"
        />
      </span>
    );
  } else if (loading) {
    // The field announces that it is busy, so the spinner stays quiet.
    lead = (
      <Loader
        aria-hidden
        size="sm"
        className={cn(slot, "[--ok-loader-size:var(--ok-input-icon)]")}
      />
    );
  } else if (shown !== null && isSearch && onSearch) {
    lead = (
      <button
        type="button"
        // Enter already searches, so the icon does not need a stop of its own in the tab order.
        tabIndex={-1}
        aria-label={messages.search}
        className={cn(
          slot,
          "ok-press ok-focus-ring ok-hover rounded-(--ok-radius-control) hover:text-foreground",
        )}
        onClick={(event) => {
          emit("press", { source: event.detail === 0 ? "keyboard" : "pointer" });
          search.run();
          field.current?.focus();
        }}
      >
        {shown}
      </button>
    );
  } else if (shown !== null) {
    lead = (
      <span aria-hidden className={slot}>
        {shown}
      </span>
    );
  }

  // The end edge: the suffix, then the clear button or the key cap. With `replace` the suffix takes
  // the key cap's place; the clear button stays.
  const keyCap = shortcut !== undefined && !(replace && hasSuffix);
  const wide = keyCap && shortcut !== undefined && HAS_MODIFIER.test(shortcut);
  const affixText = cn(
    "ok-text pointer-events-none whitespace-nowrap text-muted-foreground [&_svg:not([class*='size-'])]:size-(--ok-input-icon)",
    controlSize(STEP[size]).text,
  );

  // The text keeps clear of what sits beside it. At an edge with nothing there it is the size's side
  // padding (none for a bare field with no halo); with an icon, a padding either side of it; with a
  // prefix, what the start edge measures and the air before the text. At the end, the clear button or
  // the key cap sit one gap in, and the open button makes room for itself once there is a link.
  const edge = variant === "bare" && !focusRing ? "0px" : "var(--ok-input-px)";
  const padStart = hasPrefix
    ? sum("var(--ok-input-px)", "var(--ok-input-start)", "var(--ok-input-affix-gap)")
    : holds
      ? "calc(var(--ok-input-px) * 2 + var(--ok-input-icon))"
      : edge;
  const endControl = keyCap || clearable;
  const endRoom = wide ? KBD_WIDE_ROOM : "calc(var(--ok-input-gap) * 2 + var(--ok-input-clear))";
  const open =
    openHref !== undefined ? "calc(var(--ok-input-clear) + var(--ok-input-gap))" : undefined;
  const padEnd = hasSuffix
    ? sum("var(--ok-input-suffix)", endControl ? endRoom : "var(--ok-input-px)", open)
    : sum(endControl ? endRoom : edge, open);
  const measured = {
    "--ok-input-start": startWidth > 0 ? `${startWidth}px` : GUESS_START,
    "--ok-input-suffix": suffixWidth > 0 ? `${suffixWidth + 6}px` : GUESS_SUFFIX,
    "--ok-input-ps": padStart,
    "--ok-input-pe": padEnd,
  } as React.CSSProperties;

  return (
    <InputGroupPrimitive
      ref={wrapper}
      onInput={follow}
      style={measured}
      className={cn("relative inline-flex max-w-full", fullWidth && "w-full", TOKENS[size])}
    >
      <InputControl
        ref={composed}
        data-variant={variant}
        aria-busy={loading || undefined}
        aria-keyshortcuts={shortcut ? hint.ariaKeyshortcuts : undefined}
        className={cn(
          fieldClass({ size, variant, focusRing, focusLine, fullWidth }),
          // The key cap is under `peer` rules below: it is hidden once the field has text or focus.
          "peer ps-(--ok-input-ps) pe-(--ok-input-pe)",
          settled
            ? "transition-[background-color,outline-color,padding-inline]"
            : "transition-[background-color,outline-color]",
          // The spin buttons of a number field would sit under a suffix.
          props.type === "number" &&
            hasSuffix &&
            "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          className,
        )}
        aria-invalid={props["aria-invalid"] ?? (invalid ? true : undefined)}
        onValueChange={(...args) => {
          onValueChange?.(...args);
          search.changed(args[0]);
          if (isUrl) setTyped(args[0]);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (isUrl && !event.defaultPrevented) leave(event.currentTarget);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            isSearch &&
            onSearch &&
            event.key === "Enter" &&
            !event.nativeEvent.isComposing &&
            !event.defaultPrevented
          ) {
            search.run();
          }
        }}
        {...props}
        // With a prefix, what is typed is not a whole link, and with a protocol beyond the web the
        // browser would not know it, so it is not asked to check it as one. The field is checked
        // here, as the whole link.
        {...(isUrl && (hasPrefix || !webOnly)
          ? { type: "text", inputMode: "url", alwaysLeft: true }
          : null)}
      />
      {hasStart ? (
        <div
          ref={startBox}
          data-slot="input-start"
          className={cn(
            "absolute inset-y-0 start-(--ok-input-px) flex items-center gap-(--ok-input-gap)",
            // The icon is a button when it searches; the rest is for the eye.
            !(isSearch && onSearch) && "pointer-events-none",
          )}
        >
          {lead}
          {hasPrefix ? (
            <span dir="auto" data-slot="input-prefix" className={affixText}>
              {prefix}
            </span>
          ) : null}
        </div>
      ) : null}
      {hasSuffix || keyCap || clearable || openable ? (
        <div
          data-slot="input-end"
          className="absolute inset-y-0 end-(--ok-input-gap) flex items-center gap-(--ok-input-gap)"
        >
          {hasSuffix ? (
            <span
              ref={suffixBox}
              dir="auto"
              data-slot="input-suffix"
              className={cn(affixText, !(keyCap || clearable) && "me-(--ok-input-gap)")}
            >
              {suffix}
            </span>
          ) : null}
          {openHref !== undefined ? (
            <a
              href={openHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={messages.openLink}
              className={cn(
                "ok-press ok-focus-ring ok-hover inline-flex size-(--ok-input-clear) shrink-0 items-center justify-center rounded-(--ok-radius-control) text-muted-foreground transition-colors hover:text-foreground",
              )}
              onClick={() => emit("press", { source: "pointer" })}
            >
              <Icon icon={ExternalLinkIcon} className="size-(--ok-input-icon)" />
            </a>
          ) : null}
          {keyCap || clearable ? (
            // The key cap and the clear button take turns in one place, which is as wide as the
            // wider of them, so a suffix beside them stays where it is.
            <span className="grid items-center justify-items-center *:col-start-1 *:row-start-1">
              {clearable ? <span aria-hidden className="size-(--ok-input-clear)" /> : null}
              {keyCap ? (
                <kbd
                  aria-hidden
                  dir="ltr"
                  className="ok-step-2xs pointer-events-none me-1 inline-flex h-(--ok-badge-md) items-center gap-0.5 rounded-(--ok-radius-control) bg-(--ok-fill-1) px-1.5 font-sans leading-none text-muted-foreground [.peer:is(:focus,[data-filled])~div_&]:invisible"
                >
                  {hint.text}
                </kbd>
              ) : null}
              {clearable ? <InputClear className="me-0 size-(--ok-input-clear)" /> : null}
            </span>
          ) : null}
        </div>
      ) : null}
    </InputGroupPrimitive>
  );
}

const hasAffix = (node: React.ReactNode) => node !== undefined && node !== null && node !== false;

function Input({
  className,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  clearable = false,
  fullWidth = false,
  domains: base = EMAIL_DOMAINS,
  addDomains,
  excludeDomains,
  suffix,
  prefix,
  affixConflict,
  icon,
  loading,
  shortcut,
  onSearch,
  debounce,
  protocol,
  protocols,
  openProtocols,
  normalize,
  openable,
  suggestions,
  suggestionsOnFocus = false,
  maxSuggestions = 8,
  predict = false,
  triggers,
  onSelect,
  autoHighlight,
  loop,
  triggerShortcut,
  dismissible,
  onDismissAttempt,
  open,
  onOpenChange,
  onOpenChangeComplete,
  onQueryChange,
  controller,
  onSubmit,
  pendingAnnouncement,
  side,
  align,
  sideOffset,
  alignOffset,
  collisionPadding,
  anchor,
  keepMounted,
  empty,
  mentions,
  defaultMentions,
  onMentionsChange,
  onMentionAdd,
  maxMentions,
  allowDuplicates,
  removable,
  tokenDeletion,
  codec,
  copy,
  menuController,
  minRows,
  maxRows,
  ...props
}: InputProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const domains = resolveEmailDomains(base, addDomains, excludeDomains);
  // An email address is finished for the person: the common providers are offered after the @.
  // `domains={[]}` turns that off and leaves a plain field.
  if (domains.length > 0 && isEmailField(props)) {
    // The rules for typed text do not apply to an address, which has its own, and neither do the
    // icon, the spinner, the key cap or the search calls.
    const { type, characters, symbols, script, numerals, alwaysLeft, ...address } = props;
    void [type, characters, symbols, script, numerals, alwaysLeft];
    void [icon, loading, shortcut, onSearch, debounce, clearable, prefix, affixConflict];
    void [protocol, protocols, openProtocols, normalize, openable];
    return (
      <EmailField
        {...(address as EmailFieldProps)}
        domains={domains}
        suffix={typeof suffix === "string" ? suffix : undefined}
        look={{ size, variant, focusRing, focusLine, fullWidth }}
        data-variant={variant}
        className={className}
      />
    );
  }
  // A text or search field with words to suggest: they are offered as the person types.
  if (
    suggestions &&
    suggestions.length > 0 &&
    (props.type === undefined || props.type === "text" || props.type === "search")
  ) {
    // The rules for typed text and the other adornments do not apply: the field is a list's input.
    const { characters, symbols, script, numerals, ...field } = props;
    void [characters, symbols, script, numerals];
    void [loading, shortcut, onSearch, debounce, clearable, prefix, suffix, affixConflict];
    void [protocol, protocols, openProtocols, normalize, openable];
    return (
      <SuggestField
        {...(field as Omit<
          SuggestFieldProps,
          "suggestions" | "onFocusOpen" | "limit" | "predict" | "look" | "icon"
        >)}
        suggestions={suggestions}
        onFocusOpen={suggestionsOnFocus}
        limit={maxSuggestions}
        predict={predict}
        icon={icon}
        look={{ size, variant, focusRing, focusLine, fullWidth }}
        data-variant={variant}
        className={className}
      />
    );
  }
  // A trigger such as `@` opens suggestions at the caret. The list, and a mention when a trigger
  // inserts a token, load with the field.
  if (triggers && triggers.length > 0) {
    return (
      <React.Suspense
        fallback={
          <InputPrimitive
            data-variant={variant}
            className={className}
            aria-label={props["aria-label"]}
            placeholder={props.placeholder}
          />
        }
      >
        <TriggeredInput
          {...props}
          triggers={triggers}
          onSelect={onSelect}
          autoHighlight={autoHighlight}
          loop={loop}
          triggerShortcut={triggerShortcut}
          dismissible={dismissible}
          onDismissAttempt={onDismissAttempt}
          open={open}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          onQueryChange={onQueryChange}
          controller={controller}
          onSubmit={onSubmit}
          pendingAnnouncement={pendingAnnouncement}
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          anchor={anchor}
          keepMounted={keepMounted}
          empty={empty}
          mentions={mentions}
          defaultMentions={defaultMentions}
          onMentionsChange={onMentionsChange}
          onMentionAdd={onMentionAdd}
          maxMentions={maxMentions}
          allowDuplicates={allowDuplicates}
          removable={removable}
          tokenDeletion={tokenDeletion}
          codec={codec}
          copy={copy}
          menuController={menuController}
          minRows={minRows}
          maxRows={maxRows}
          size={size}
          variant={variant}
          focusRing={focusRing}
          focusLine={focusLine}
          fullWidth={fullWidth}
          className={className}
        />
      </React.Suspense>
    );
  }
  // A field with nothing beside its text stays a plain input. A search field has a magnifier unless
  // it is turned off, so it is adorned by default.
  const search = props.type === "search" && icon !== false;
  const adorned =
    clearable ||
    search ||
    (icon !== undefined && icon !== false) ||
    loading !== undefined ||
    shortcut ||
    hasAffix(prefix) ||
    hasAffix(suffix) ||
    // A link field is completed and checked when it is left.
    props.type === "url";
  if (!adorned) {
    return (
      <InputControl
        data-variant={variant}
        className={cn(fieldClass({ size, variant, focusRing, focusLine, fullWidth }), className)}
        {...props}
      />
    );
  }
  return (
    <AdornedField
      size={size}
      variant={variant}
      focusRing={focusRing}
      focusLine={focusLine}
      clearable={clearable}
      fullWidth={fullWidth}
      icon={icon}
      loading={loading}
      shortcut={shortcut}
      prefix={prefix}
      suffix={suffix}
      affixConflict={affixConflict}
      protocol={protocol}
      protocols={protocols}
      openProtocols={openProtocols}
      normalize={normalize}
      openable={openable}
      onSearch={onSearch}
      debounce={debounce}
      className={className}
      {...props}
    />
  );
}

// A group is sized as a control is: its height, text and icons are the bundle's, and the parts inside
// read the handles of `TOKENS`. A block addon or a textarea makes it as tall as its content.
function groupSize(size: Size) {
  const { height, text, icon } = controlSize(STEP[size]);
  return [height, text, icon, TOKENS[size]].join(" ");
}

const inputGroupVariants = cva(
  [
    "group/input-group relative flex w-full min-w-0 flex-wrap items-center",
    // The dividers inside a group (the format switch of a Color picker, the unit of a Scrub input)
    // read this color.
    "[--ok-edge:var(--border-strong,var(--border))]",
    "has-[>[data-align^=block]]:h-auto has-[>[data-slot=textarea]]:h-auto",
    // The control gives up its own start padding to an addon that sits before it.
    "has-[>[data-align=inline-start]]:[&>[data-slot=input]]:ps-(--ok-input-gap)",
    "has-[>[data-align=inline-end]]:[&>[data-slot=input]]:pe-(--ok-input-gap)",
    // A textarea in the group is styled by its slot, as a button is in a button group.
    "[&>[data-slot=textarea]]:min-w-0 [&>[data-slot=textarea]]:flex-1 [&>[data-slot=textarea]]:rounded-none [&>[data-slot=textarea]]:border-0 [&>[data-slot=textarea]]:bg-transparent [&>[data-slot=textarea]]:shadow-none [&>[data-slot=textarea]]:outline-none [&>[data-slot=textarea]]:focus-visible:outline-none",
  ],
  {
    variants: {
      /** Fills the width of its container. Left out, the group is as wide as its content. */
      fullWidth: { true: "", false: "inline-flex w-80" },
      size: {
        xs: groupSize("xs"),
        sm: groupSize("sm"),
        default: groupSize("default"),
        lg: groupSize("lg"),
        xl: groupSize("xl"),
        "2xl": groupSize("2xl"),
      },
    },
    defaultVariants: { size: "default", fullWidth: false },
  },
);

// The two looks of a field on the group that draws the fill.
const GROUP_VARIANT: Record<Variant, string> = GROUP_BOX;

function InputGroup({
  className,
  size = "default",
  fullWidth = false,
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupPrimitive>, "className"> &
  VariantProps<typeof inputGroupVariants> & {
    className?: string;
    /** How the group looks: `soft` (default), a fill with no edge, or `bare` with no box. */
    variant?: Variant;
    /** Shows the soft focus halo while a control inside has the focus. Off by default, as on an `Input`. */
    focusRing?: boolean;
    /** A `bare` group only: a thin line under it while a control inside has the keyboard focus. */
    focusLine?: boolean;
  }) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  return (
    <InputGroupPrimitive
      data-size={size}
      data-variant={variant}
      className={cn(
        inputGroupVariants({ size, fullWidth }),
        GROUP_VARIANT[variant],
        fieldFocus("within", variant, { focusRing, focusLine }),
        className,
      )}
      {...props}
    />
  );
}

// The control of a group. The group draws the fill and the ring, and sets the size: the text is the
// group's, which the input inherits, and the padding is the size's.
function InputGroupInput({
  className,
  ...props
}: Omit<
  InputProps,
  | "size"
  | "variant"
  | "focusRing"
  | "focusLine"
  | "clearable"
  | "domains"
  | "suffix"
  | "addDomains"
  | "excludeDomains"
  | "fullWidth"
  | AdornProps
  | FieldTriggerKey
>) {
  return (
    <InputControl
      className={cn(
        BARE_CONTROL,
        "h-full px-(--ok-input-px) placeholder:text-muted-foreground",
        // A bare group has no side padding. The edge an addon sits against keeps its gap: that rule
        // names the addon too, so it is the more specific one.
        "group-data-[variant=bare]/input-group:px-0",
        NO_NATIVE_CLEAR,
        // Under 16px the text is 16px on a narrow screen, and the line is level with an Input's.
        "group-data-[size=xs]/input-group:max-md:text-base group-data-[size=sm]/input-group:max-md:text-base group-data-[size=default]/input-group:max-md:text-base group-data-[size=lg]/input-group:max-md:text-base",
        className,
      )}
      {...props}
    />
  );
}

// Where an addon sits is its `order`, not its place in the markup. Write it after the control so
// Tab reaches the control first in both directions, and the addon still draws where `align` says.
const inputGroupAddonVariants = cva(
  "ok-text flex shrink-0 cursor-text items-center justify-center gap-(--ok-input-gap) font-medium text-muted-foreground select-none",
  {
    variants: {
      align: {
        "inline-start": "-order-1 ps-(--ok-input-px)",
        "inline-end": "order-1 pe-(--ok-input-px)",
        "block-start": "-order-2 w-full basis-full justify-start px-(--ok-input-px) pt-2",
        "block-end": "order-2 w-full basis-full justify-start px-(--ok-input-px) pb-2",
      },
    },
    defaultVariants: { align: "inline-start" },
  },
);

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      {...props}
    />
  );
}

function InputGroupText({
  className,
  render,
  ...props
}: React.ComponentProps<"span"> & { render?: RenderProp }) {
  return renderElement(
    "span",
    mergeProps(
      { "data-slot": "input-group-text" },
      {
        className: cn(
          "ok-text flex items-center gap-(--ok-input-gap) text-muted-foreground [&_svg]:pointer-events-none",
          className,
        ),
      },
      props,
    ),
    render,
  );
}

// An empty field has nothing to clear, so the button is not rendered then. Its name comes from the
// messages, and a press is heard through the feedback seam like any other press.
function InputClear({
  className,
  children,
  "aria-label": label,
  onPointerDown,
  onClick,
  ...props
}: Omit<React.ComponentProps<typeof InputClearPrimitive>, "className"> & { className?: string }) {
  const messages = useMessages();
  const emit = useFeedback();
  return (
    <InputClearPrimitive
      aria-label={label ?? messages.clear}
      className={cn(
        "ok-press ok-focus-ring ok-hover relative order-1 me-1 inline-flex size-(--ok-control-xs) shrink-0 items-center justify-center rounded-(--ok-radius-control) text-muted-foreground transition-colors hover:text-foreground",
        "pointer-coarse:after:absolute pointer-coarse:after:inset-0 pointer-coarse:after:m-auto pointer-coarse:after:size-full pointer-coarse:after:min-h-(--ok-control-xs) pointer-coarse:after:min-w-(--ok-control-xs)",
        className,
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented && event.button === 0) emit("press", { source: "pointer" });
      }}
      onClick={(event) => {
        onClick?.(event);
        // A pointer press was heard when it began. A click with no pointer is the keyboard or an
        // assistive technology.
        if (!event.defaultPrevented && event.detail === 0) emit("press", { source: "keyboard" });
      }}
      {...props}
    >
      {children ?? <Icon icon={CloseIcon} className="size-3.5" />}
    </InputClearPrimitive>
  );
}

// The providers an InputEmail suggests, the most common first.
const EMAIL_DOMAINS = [
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "yahoo.com",
  "icloud.com",
  "proton.me",
] as const;

const cleanDomain = (domain: string) => domain.trim().replace(/^@/, "").toLowerCase();

/** The providers an email field offers: `add` first, then `base` (the common ones by default),
 * with `exclude` taken out and each provider once. */
function resolveEmailDomains(
  base: readonly string[] = EMAIL_DOMAINS,
  add: readonly string[] = [],
  exclude: readonly string[] = [],
): string[] {
  const out = new Set([...add, ...base].map(cleanDomain));
  for (const domain of exclude) out.delete(cleanDomain(domain));
  out.delete("");
  return [...out];
}

// What is typed before the @ is kept; the domains that start with what follows it are offered.
// Nothing is offered for an empty name, and nothing once the address is one of the suggestions.
function emailSuggestions(text: string, domains: readonly string[]) {
  const at = text.indexOf("@");
  const name = at < 0 ? text : text.slice(0, at);
  if (!name || /\s/.test(name)) return [];
  const typed = at < 0 ? "" : text.slice(at + 1).toLowerCase();
  return domains.flatMap((domain) =>
    domain.startsWith(typed) && `${name}@${domain}` !== text ? [`${name}@${domain}`] : [],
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

// The suggestions that hold what is typed, those that start with it first, in the order given. The
// one that is already the text is left out, and an empty text offers none unless `all` is set.
function matchSuggestions(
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

type SuggestFieldProps = Omit<
  React.ComponentProps<typeof AutocompleteInput>,
  "size" | "name" | "disabled" | "required" | "onChange" | "className"
> & {
  className?: string;
  suggestions: readonly string[];
  onFocusOpen: boolean;
  limit: number;
  predict: boolean;
  look: FieldLook;
  icon?: React.ReactNode | false;
  alwaysLeft?: boolean;
  value?: string;
  defaultValue?: string;
  /** Called with the new text, typed or picked. */
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
};

// What an Input becomes when it has `suggestions`: the words that hold what is typed are offered
// below it. The text stays free, so anything typed is a value. It is a UI SDK Autocomplete, so the
// keys, the focus and the announcements are the list's own.
function SuggestField({
  className,
  suggestions,
  onFocusOpen,
  limit,
  predict,
  look,
  icon,
  alwaysLeft,
  value,
  defaultValue = "",
  onValueChange,
  name,
  disabled,
  readOnly,
  required,
  type = "text",
  inputMode,
  autoComplete,
  onKeyDown,
  onKeyUp,
  onSelect,
  onInput,
  onClick,
  onFocus,
  onBlur,
  ref,
  ...props
}: SuggestFieldProps) {
  const messages = useMessages();
  const [own, setOwn] = React.useState(defaultValue);
  const text = value ?? own;
  // The list is given by its content, so a new array with the same words is not a change.
  const key = suggestions.join("\n");
  const items = React.useMemo(
    () => matchSuggestions(text, suggestions, limit, onFocusOpen),
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [text, key, limit, onFocusOpen],
  );
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  const direction = directionOf(type, inputMode, autoComplete, alwaysLeft);
  const size = look.size ?? "default";
  const search = type === "search" && icon !== false;
  const shown = icon === false ? null : (icon ?? (search ? <Icon icon={SearchIcon} /> : null));
  // The prediction is the rest of the first suggestion that starts with the text, as it is written
  // in the suggestion. It shows while the field has focus and the caret is at the end of the text.
  const [focused, setFocused] = React.useState(false);
  const [atEnd, setAtEnd] = React.useState(true);
  const word = predict
    ? items.find(
        (item) => item.length > text.length && item.toLowerCase().startsWith(text.toLowerCase()),
      )
    : undefined;
  const rest = word !== undefined && text !== "" ? word.slice(text.length) : "";
  const ghost = rest !== "" && focused && atEnd;
  // Where the caret is changes with the keys, the pointer and the text, so each of them reads it.
  const track = (input: HTMLInputElement) =>
    setAtEnd(
      input.selectionStart === input.value.length && input.selectionEnd === input.value.length,
    );
  const accept = () => {
    if (word === undefined) return;
    setOwn(word);
    onValueChange?.(word);
  };
  const edge = look.variant === "bare" && !look.focusRing ? "0px" : "var(--ok-input-px)";
  // The room for the icon is on the wrapper, which the typed text mirrored for the prediction reads too.
  const lead = shown !== null ? "calc(var(--ok-input-px) * 2 + var(--ok-input-icon))" : edge;
  const field = (
    <AutocompleteInput
      ref={composed}
      type={type}
      dir={direction}
      data-ok-ltr={direction === "ltr" ? "" : undefined}
      inputMode={inputMode}
      autoComplete={autoComplete ?? "off"}
      enterKeyHint={type === "search" ? "search" : undefined}
      className={cn(
        fieldClass(look),
        type === "search" && "appearance-none",
        direction === "auto" && "not-data-filled:[direction:inherit]",
        shown !== null && "ps-(--ok-input-ps)",
        className,
      )}
      {...props}
      onFocus={(event) => {
        onFocus?.(event);
        setFocused(true);
        track(event.currentTarget);
      }}
      onInput={(event) => {
        onInput?.(event);
        track(event.currentTarget);
      }}
      onClick={(event) => {
        onClick?.(event);
        track(event.currentTarget);
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        track(event.currentTarget);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        setFocused(false);
      }}
      onSelect={(event) => {
        onSelect?.(event);
        track(event.currentTarget);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!ghost || event.defaultPrevented || event.nativeEvent.isComposing) return;
        // The arrow that goes on in the direction of the text takes the prediction too. A list item
        // the person has moved to with the arrows is theirs: Tab then leaves it to the list.
        const on =
          getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
        const chosen = event.currentTarget.getAttribute("aria-activedescendant");
        if ((event.key === "Tab" && !event.shiftKey && !chosen) || event.key === on) {
          event.preventDefault();
          accept();
        }
      }}
    />
  );
  const mirrored = predict && (
    // The typed text again, hidden, so the rest of the word sits right after it.
    <div
      aria-hidden="true"
      style={{ paddingInlineStart: lead }}
      className={cn(
        "ok-text pointer-events-none absolute inset-0 flex items-center overflow-hidden",
        controlSize(STEP[size]).text,
        ZOOM[size],
        !ghost && "invisible",
      )}
    >
      <span dir="auto" className="whitespace-pre">
        <span className="invisible">{text}</span>
        <span className="text-muted-foreground/70">{rest}</span>
      </span>
    </div>
  );
  return (
    <Autocomplete
      value={text}
      onValueChange={(next) => {
        setOwn(next);
        onValueChange?.(next);
      }}
      items={items}
      filter={false}
      openOnFocus={onFocusOpen}
      name={name}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      {shown !== null || predict ? (
        <div
          style={{ "--ok-input-ps": lead } as React.CSSProperties}
          className={cn(
            "relative inline-flex max-w-full",
            TOKENS[size],
            look.fullWidth && "w-full",
          )}
        >
          {field}
          {mirrored}
          {shown !== null ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 start-(--ok-input-px) flex items-center text-muted-foreground [&_svg]:size-full"
            >
              <span className="flex size-(--ok-input-icon) items-center justify-center">
                {shown}
              </span>
            </span>
          ) : null}
        </div>
      ) : (
        field
      )}
      {items.length > 0 && (
        <AutocompleteContent sideOffset={4} className={SUGGEST_POPUP}>
          <AutocompleteList aria-label={messages.inputSuggestions}>
            {items.map((item) => (
              <AutocompleteItem key={item} value={item} dir="auto" className={suggestItem(look)}>
                {item}
              </AutocompleteItem>
            ))}
          </AutocompleteList>
        </AutocompleteContent>
      )}
    </Autocomplete>
  );
}

type EmailFieldProps = Omit<
  React.ComponentProps<typeof AutocompleteInput>,
  "type" | "size" | "name" | "disabled" | "required" | "onChange"
> & {
  className?: string;
  domains: readonly string[];
  suffix?: string;
  look: FieldLook;
  value?: string;
  defaultValue?: string;
  /** Called with the new text, typed or picked. */
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
};

// A fixed ending is written with its @, however it was given.
const cleanSuffix = (suffix?: string) => {
  const own = suffix?.trim().replace(/^@/, "");
  return own ? `@${own}` : undefined;
};

// What is typed beside the whole address it makes: the ending is added to a name with no @ of its
// own, and an address that already has one is left as it is. The field shows the typed part, so an
// address that is the name and the ending shows as the name again.
const typedPart = (address: string, suffix?: string) =>
  suffix && address.endsWith(suffix) && !address.slice(0, -suffix.length).includes("@")
    ? address.slice(0, -suffix.length)
    : address;
const wholeAddress = (typed: string, suffix?: string) =>
  suffix && typed && !typed.includes("@") ? typed + suffix : typed;

// What an Input becomes when it is an email field: type a name and the providers are offered below
// it, type part of a provider after the @ and the list narrows. The text stays free: anything typed
// is a value, so an address on another domain is just typed out. It is a UI SDK Autocomplete, so
// the keys, the focus and the announcements are the list's own.
function EmailField({
  className,
  domains,
  suffix: given,
  look,
  value,
  defaultValue = "",
  onValueChange,
  name,
  disabled,
  readOnly,
  required,
  ref,
  ...props
}: EmailFieldProps) {
  const messages = useMessages();
  const suffix = cleanSuffix(given);
  const [own, setOwn] = React.useState(defaultValue);
  // The whole address, as the form and the callback see it. The field shows the typed part.
  const address = value ?? own;
  const text = typedPart(address, suffix);
  // The list is given by its content, so a new array with the same providers is not a change.
  const key = domains.join(" ");
  const items = React.useMemo(
    // With an ending, the providers wait until an @ says the address is on another domain.
    () => (suffix && !text.includes("@") ? [] : emailSuggestions(text, domains)),
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [text, key, suffix],
  );
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  const hint = React.useId();
  const showSuffix = Boolean(suffix) && text !== "" && !text.includes("@");
  const size = look.size ?? "default";
  const edge = look.variant === "bare" && !look.focusRing ? "0px" : "var(--ok-input-px)";
  const field = (
    <AutocompleteInput
      ref={composed}
      // With an ending the typed part is a name, not yet an address, so the browser is not asked
      // to check it as one. The whole address goes to the form from a hidden field.
      type={suffix ? "text" : "email"}
      dir="ltr"
      data-ok-ltr={suffix ? undefined : ""}
      inputMode="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      className={cn(fieldClass(look), className)}
      {...props}
      aria-describedby={
        suffix
          ? [props["aria-describedby"], hint].filter(Boolean).join(" ")
          : props["aria-describedby"]
      }
    />
  );
  return (
    <Autocomplete
      value={text}
      onValueChange={(next) => {
        const whole = wholeAddress(next, suffix);
        setOwn(whole);
        onValueChange?.(whole);
      }}
      items={items}
      filter={false}
      name={suffix ? undefined : name}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      {suffix ? (
        <div
          className={cn(
            "relative inline-flex max-w-full",
            TOKENS[size],
            look.fullWidth && "w-full",
          )}
        >
          {field}
          {showSuffix && (
            // The typed text again, hidden, so the ending sits right after it.
            <div
              aria-hidden="true"
              dir="ltr"
              style={{ paddingInline: edge }}
              className={cn(
                "ok-text pointer-events-none absolute inset-0 flex items-center overflow-hidden",
                controlSize(STEP[size]).height,
                controlSize(STEP[size]).text,
                ZOOM[size],
              )}
            >
              <span className="invisible whitespace-pre">{text}</span>
              <span className="whitespace-pre text-muted-foreground">{suffix}</span>
            </div>
          )}
          <span id={hint} className="sr-only">
            {suffix}
          </span>
          {name && <input type="hidden" name={name} value={address} disabled={disabled} />}
        </div>
      ) : (
        field
      )}
      {items.length > 0 && (
        <AutocompleteContent sideOffset={4} className={SUGGEST_POPUP}>
          <AutocompleteList aria-label={messages.emailSuggestions}>
            {items.map((item) => (
              <AutocompleteItem
                key={item}
                value={item}
                dir="ltr"
                data-ok-ltr=""
                className={suggestItem(look)}
              >
                {item}
              </AutocompleteItem>
            ))}
          </AutocompleteList>
        </AutocompleteContent>
      )}
    </Autocomplete>
  );
}

export {
  EMAIL_DOMAINS,
  fieldClass,
  GROUP_VARIANT,
  Input,
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  inputGroupAddonVariants,
  inputGroupVariants,
  matchSuggestions,
  resolveEmailDomains,
  createTokenInputController as createMentionController,
  createTriggerMenuController,
  createTriggerMenuController as createMentionMenuController,
  fromMentionValue,
  parseMentions,
  serializeMentions,
  toLabel as mentionLabel,
  toMentionValue,
};
export type {
  FieldTrigger,
  FieldTriggerLoader,
  FieldTriggerOption,
  InputProps,
  Mention,
  MentionValue,
  TriggerMenuData,
};
