// SPDX-License-Identifier: Apache-2.0
"use client";

import { useAsyncOptions } from "@ui-sdk/react/async-options";
import {
  Combobox as ComboboxPrimitive,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxCreate,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxList,
  ComboboxStatus,
} from "@ui-sdk/react/combobox";
import { AnimatePresence, LazyMotion, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { COMBOBOX_BARE, fieldLook, LIT_EDGE, POPUP_LOOK_FLAT } from "@/lib/okui/look-maps";
import { nudge } from "@/hooks/okui/use-blocked-press";
import { useMessages } from "@/hooks/okui/use-messages";
import { GROUP_SURFACE, fieldFocus } from "@/lib/okui/control";
import { FIELD_BUTTON, type FieldSize } from "@/lib/okui/date-field";
import { toNumerals, type Numerals } from "@/lib/okui/digits";
import { AddIcon } from "@/lib/okui/icons/add";
import { CloseIcon } from "@/lib/okui/icons/close";
import { useFeedback } from "@/lib/okui/feedback";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

/** A tag with a label that differs from the value it stands for. */
export type TagItem = {
  value: string;
  /** What the tag shows. It shows the value when this is omitted. */
  label?: string;
  /** A suggestion that cannot be chosen. */
  disabled?: boolean;
};

/** A tag is its text, or an object when the label and the value differ. */
export type TagValue = string | TagItem;

/** What made the list of tags change. */
export type TagChangeReason =
  | "enter"
  | "delimiter"
  | "paste"
  | "blur"
  | "suggestion"
  | "remove"
  | "clear";

export type TagChangeDetails = {
  reason: TagChangeReason;
  /** The tags this change added, in the shape the list uses. */
  added: TagValue[];
  /** The tags this change removed. */
  removed: TagValue[];
};

/** Why a tag is marked: the text of the message that says it. */
export type TagProblem = string;

type TagInputVariant = "outline" | "soft" | "bare";

// What the tag a person typed is called inside the field: an identity that stays with the chip
// while the list around it changes, the text it is compared by, the label it shows, the value it
// submits and, if it failed a check, the reason.
type Tag = {
  id: string;
  value: string;
  label: string;
  source: TagValue;
  problem: string | null;
};

type Suggestion = { value: string; label: string; disabled?: boolean };

const valueOf = (tag: TagValue) => (typeof tag === "string" ? tag : tag.value);
const labelOf = (tag: TagValue) => (typeof tag === "string" ? tag : (tag.label ?? tag.value));
// Tags are the same tag when they read the same, whatever the case or the space around them.
const same = (text: string) => text.trim().toLocaleLowerCase();
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const QUIET_MS = 1200;

// The class names are written out in full: Tailwind finds classes by reading the source.
// The look of a field, as on a Select: `outline` is the edge and the light fill every field has,
// `soft` a fill with no edge (the red edge still comes back when it is invalid), `bare` no box.
const FILLED_SOFT = [
  "has-[input:not(:placeholder-shown)]:bg-muted",
  "has-[[data-slot=combobox-chip]]:bg-muted",
  "has-[[data-filled]]:bg-muted",
].join(" ");
const FILLED_BARE = [
  "has-[input:not(:placeholder-shown)]:bg-transparent",
  "has-[[data-slot=combobox-chip]]:bg-transparent",
  "has-[[data-filled]]:bg-transparent",
].join(" ");
const VARIANT: Record<TagInputVariant, string> = {
  ...fieldLook({ soft: FILLED_SOFT }),
  outline: "has-[[data-slot=combobox-chip]]:bg-input/50",
  // `COMBOBOX_BARE` keeps a clear edge; a bare field has none at all, so its width is 0.
  bare: `${COMBOBOX_BARE} border-0 ${FILLED_BARE}`,
};

// The box. Chips wrap onto more rows, so the height is a minimum, and the same 3px of space is
// kept above, below and beside the chips, so a chip is as far from every edge of the box as from
// the next one. The text keeps the 10px a text field has by its own padding.
const SHELL = [
  GROUP_SURFACE,
  "group/field relative flex min-w-0 items-start gap-1 p-[3px]",
  "has-[input:disabled]:opacity-50",
  "has-[[aria-invalid=true],[data-invalid]]:[--ok-ring-color:var(--destructive)] has-[[aria-invalid=true],[data-invalid]]:[--ok-mark-share:100%]",
].join(" ");

const SHELL_SIZE: Record<FieldSize, string> = {
  xs: "min-h-(--ok-control-xs) rounded-(--ok-radius-control-xs) text-xs",
  sm: "min-h-(--ok-control-sm) rounded-(--ok-radius-control-sm) text-sm",
  default: "min-h-(--ok-control-md) rounded-(--ok-radius-control) text-sm",
  lg: "min-h-(--ok-control-lg) rounded-(--ok-radius-control-lg) text-sm",
  xl: "min-h-(--ok-control-xl) rounded-(--ok-radius-control-xl) text-base",
  "2xl": "min-h-(--ok-control-2xl) rounded-(--ok-radius-control-2xl) text-lg",
};

// A chip is the height of the field less 2px of edge and 6px of space: 16, 20, 24, 28, 32 and 40.
const CHIP_SIZE: Record<FieldSize, string> = {
  xs: "h-4 text-[0.6875rem]",
  sm: "h-5 text-xs",
  default: "h-6 text-xs",
  lg: "h-7 text-sm",
  xl: "h-8 text-sm",
  "2xl": "h-10 text-base",
};
const INPUT_SIZE: Record<FieldSize, string> = {
  xs: "h-4 text-xs",
  sm: "h-5 text-sm",
  default: "h-6 text-sm",
  lg: "h-7 text-sm",
  xl: "h-8 text-base",
  "2xl": "h-10 text-lg",
};
const RADIUS: Record<FieldSize, string> = {
  xs: "--ok-radius-control-xs",
  sm: "--ok-radius-control-sm",
  default: "--ok-radius-control",
  lg: "--ok-radius-control-lg",
  xl: "--ok-radius-control-xl",
  "2xl": "--ok-radius-control-2xl",
};
// A chip's corners are the field's less the 4px between its edge and the chip, and the remove button
// inside it keeps 2px more, so the curves of the three share a center.
const chipRadius = (size: FieldSize) => `max(2px, calc(var(${RADIUS[size]}) - 4px))`;
const removeRadius = (size: FieldSize) => `max(2px, calc(var(${RADIUS[size]}) - 6px))`;
// The room inside the box for the controls at its ends: the field less its edge and the 3px of space
// around the chips (8px in all). The shared button style leaves less space on `xs`, which would make
// the row, and so the field, taller than its token.
const CONTROL_TOKEN: Record<FieldSize, string> = {
  xs: "--ok-control-xs",
  sm: "--ok-control-sm",
  default: "--ok-control-md",
  lg: "--ok-control-lg",
  xl: "--ok-control-xl",
  "2xl": "--ok-control-2xl",
};
const innerSide = (size: FieldSize) => `calc(var(${CONTROL_TOKEN[size]}) - 8px)`;
const endButtonStyle = (size: FieldSize): React.CSSProperties => ({
  width: innerSide(size),
  height: innerSide(size),
  borderRadius: chipRadius(size),
});
const REMOVE_SIZE: Record<FieldSize, string> = {
  xs: "size-3",
  sm: "size-4",
  default: "size-5",
  lg: "size-6",
  xl: "size-7",
  "2xl": "size-9",
};

const CHIP = [
  // A tint of the text color, as the soft look of a field is, so the tag shows on any surface.
  "ok-nudge ok-focus-ring inline-flex max-w-full min-w-0 shrink-0 items-center gap-1 bg-foreground/12 ps-2 pe-0.5 text-foreground",
  "group-data-[variant=soft]/field:bg-foreground/16",
  "data-disabled:opacity-60",
  "data-invalid:bg-destructive/10 data-invalid:text-destructive data-invalid:ring-1 data-invalid:ring-inset data-invalid:ring-destructive/60",
  "focus-visible:bg-foreground/28 data-invalid:focus-visible:bg-destructive/20",
].join(" ");
const CHIP_REMOVE =
  "ok-press inline-flex shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground in-data-invalid:text-destructive in-data-invalid:hover:bg-destructive/15";
const MORE =
  "ok-press inline-flex shrink-0 cursor-pointer items-center justify-center bg-transparent px-2 text-muted-foreground tabular-nums transition-colors hover:text-foreground";

const INPUT =
  "ok-text min-w-16 flex-1 border-0 bg-transparent px-[7px] font-[inherit] text-inherit outline-none placeholder:text-muted-foreground focus-visible:outline-none read-only:cursor-default";

// The popup is the same surface as the popup of a Select.
const POPUP =
  "ok-popup ok-text pointer-events-auto m-0 flex max-h-(--available-height) min-w-(--anchor-width) max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-(--ok-radius-surface) border border-(--ok-edge) bg-popover p-0 text-popover-foreground shadow-md whitespace-normal [--ok-edge:var(--border-strong,var(--border))]";
const ROW =
  "relative flex min-h-8 cursor-default items-center gap-2 rounded-(--ok-radius-control-sm) px-2.5 py-1.5 text-start text-sm select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-50";

type LooseRoot = React.ComponentType<Record<string, unknown> & { children?: React.ReactNode }>;
const Combobox = ComboboxPrimitive as unknown as LooseRoot;

// The animation code loads after the first paint, so a page of tag inputs carries only the small
// `m` elements until a tag first comes or goes.
const features = () => import("motion/react").then((module) => module.domAnimation);

/** What a loader of suggestions gets next to the text: a signal that aborts when the text changes. */
export type TagSuggestionContext = { signal: AbortSignal };

export type TagInputProps<T extends TagValue = string> = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "value" | "children" | "className" | "prefix"
> & {
  /** The tags, as strings or as `{ value, label }`. Use it with `onValueChange`. */
  value?: readonly T[];
  /** The tags before anything is added, when you do not control them. */
  defaultValue?: readonly T[];
  /**
   * Called with the whole list after every add, remove and clear. `details.reason` says which, and
   * `added` and `removed` name what changed. The list has the shape of the one you gave.
   */
  onValueChange?: (value: T[], details: TagChangeDetails) => void;
  /** The text of the field, when you control it. */
  inputValue?: string;
  /** Called when the text of the field changes. */
  onInputValueChange?: (text: string) => void;
  /**
   * Characters that end a tag as they are typed or pasted, besides Enter. A comma, an Arabic comma
   * and an Arabic semicolon by default. `[]` leaves only Enter.
   */
  delimiters?: readonly string[];
  /** Whether Enter adds the text as a tag. */
  addOnEnter?: boolean;
  /** Whether leaving the field adds what is typed, so it is not lost. */
  addOnBlur?: boolean;
  /** Whether the same tag can be added twice. A duplicate is refused otherwise, with a nudge. */
  allowDuplicates?: boolean;
  /** The most tags the field holds. Past it the field says so, and refuses more. */
  max?: number;
  /** The fewest characters a tag has. A shorter tag is invalid. */
  minLength?: number;
  /** The most characters a tag has. The field stops accepting text at it, and a longer paste is invalid. */
  maxLength?: number;
  /** A pattern a tag matches to be valid. A string is a regular expression source. */
  pattern?: RegExp | string;
  /**
   * Checks a tag: `true` or nothing when it is valid, `false` or the text of a message when not.
   * Runs after `minLength`, `maxLength` and `pattern`.
   */
  validate?: (tag: string) => boolean | string | null | undefined | void;
  /** Whether an invalid tag is refused and stays in the field as text. It is added with an error look otherwise. */
  rejectInvalid?: boolean;
  /** Fixed suggestions, as strings or as `{ value, label }`. They open in a list under the field. */
  suggestions?: readonly TagValue[];
  /**
   * Suggestions from a server for the text typed, through `useAsyncOptions`. Stale requests are
   * aborted through `signal`. It runs once typing pauses for `suggestionDelay`.
   */
  loadSuggestions?: (query: string, context: TagSuggestionContext) => Promise<readonly TagValue[]>;
  /** Milliseconds typing pauses before `loadSuggestions` runs. */
  suggestionDelay?: number;
  /** How many characters are typed before `loadSuggestions` runs. */
  suggestionMinLength?: number;
  /**
   * Whether text that is not a suggestion becomes a tag, with a row in the list to say so. Turn it
   * off to take tags only from the list. On by default.
   */
  creatable?: boolean;
  /** The height of the field and the size of the chips, from the control tokens. */
  size?: FieldSize;
  /** The field fills the width of its container. It is `20rem` wide otherwise. */
  fullWidth?: boolean;
  /** How the field looks: `outline`, `soft` (default) with a fill and no edge, or `bare` with no box. */
  variant?: TagInputVariant;
  /** Shows the soft focus halo. Off by default for every variant, as on an `Input`. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
  focusLine?: boolean;
  /** Marks the field wrong: the edge turns red. A Field sets it for you, and an invalid tag does. */
  invalid?: boolean;
  /** A spinner at the end, while something is being checked. Suggestions on their way show it too. */
  loading?: boolean;
  /** A button that removes every tag, shown while there is something to remove. */
  clearable?: boolean;
  /** What shows while there are no tags. */
  placeholder?: string;
  /** Tags can be read and tabbed to but not changed. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Blocks a form from being submitted until there is a tag. */
  required?: boolean;
  /** The name each tag submits under, as one entry per tag. */
  name?: string;
  /** Submit one entry with the tags joined by this instead of one per tag, such as `","`. */
  submitSeparator?: string;
  /** The id of a form to belong to, when the field is not inside it. */
  form?: string;
  /** The id of the text input, so a label outside a Field can point to it. */
  id?: string;
  /** Something before the tags, such as an icon. */
  startContent?: React.ReactNode;
  /** Something after the tags and the buttons, such as a hint. */
  endContent?: React.ReactNode;
  /** With `max`, shows how many tags there are of how many. */
  showCount?: boolean;
  /**
   * How many tags show while the field does not have the focus. The others collapse into a `+N`
   * that opens them, and everything shows again on focus.
   */
  maxVisible?: number;
  /** The digits that tags and the count are written in. The values are not changed. */
  numerals?: Numerals;
  /** The class of the field's box. */
  className?: string;
  "aria-label"?: string;
};

// A chosen tag carries the identity the field gave it. A suggestion is its value, so one that is
// chosen is told apart from the tags and becomes a new tag.
const isTag = (entry: Tag | Suggestion | string): entry is Tag =>
  typeof entry === "object" && "id" in entry;
const identityOf = (entry: Tag | Suggestion | string) =>
  typeof entry === "string" ? entry : isTag(entry) ? entry.id : entry.value;

// What a chip needs at hand, to find the chip of a tag in the page.
const chipOf = (shell: HTMLElement | null, id: string) =>
  shell?.querySelector<HTMLElement>(
    `[data-slot="combobox-chip"][data-value="${CSS.escape(id)}"]`,
  ) ?? null;

/**
 * A field that turns typed text into removable tags. Enter, a comma or an Arabic comma ends a tag,
 * a paste with commas adds several, Backspace selects the last tag and again removes it, and the
 * arrow keys move between tags, reversed when the page reads from the end. Suggestions are a list under the
 * field that comes from an array or from a server, and `creatable` lets text that is not in it
 * become a tag. Built on the UI SDK Combobox with `multiple`.
 */
function TagInput<T extends TagValue = string>({
  value: controlled,
  defaultValue,
  onValueChange,
  inputValue: controlledText,
  onInputValueChange,
  delimiters = [",", "،", "؛"],
  addOnEnter = true,
  addOnBlur = true,
  allowDuplicates = false,
  max,
  minLength,
  maxLength,
  pattern,
  validate,
  rejectInvalid = false,
  suggestions,
  loadSuggestions,
  suggestionDelay = 250,
  suggestionMinLength = 0,
  creatable = true,
  size = "default",
  fullWidth = false,
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  invalid = false,
  loading = false,
  clearable = false,
  placeholder,
  readOnly = false,
  disabled = false,
  required = false,
  name,
  submitSeparator,
  form,
  id,
  startContent,
  endContent,
  showCount = false,
  maxVisible,
  numerals,
  className,
  "aria-label": ariaLabel,
  ...rest
}: TagInputProps<T>) {
  const { variant, focusRing, depth } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const isControlled = controlled !== undefined;
  const [inner, setInner] = React.useState<readonly TagValue[]>(defaultValue ?? []);
  const sources = (isControlled ? controlled : inner) as readonly TagValue[];

  // The text the field holds.
  const [ownText, setOwnText] = React.useState("");
  const text = controlledText ?? ownText;
  const setText = (next: string) => {
    if (controlledText === undefined) setOwnText(next);
    onInputValueChange?.(next);
  };

  const [shell, setShell] = React.useState<HTMLElement | null>(null);
  const [focused, setFocused] = React.useState(false);
  const [said, setSaid] = React.useState("");
  const saidTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(saidTimer.current), []);
  // The same sentence twice in a row is not read twice by a live region, so a space tells them apart.
  const say = (sentence: string) => {
    clearTimeout(saidTimer.current);
    setSaid((previous) => (previous === sentence ? `${sentence} ` : sentence));
    saidTimer.current = setTimeout(() => setSaid(""), QUIET_MS * 3);
  };
  const fill = (template: string, values: Record<string, string>) =>
    template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
  const reduced = useReducedMotion() ?? false;
  const show = React.useCallback(
    (text: string) => (numerals ? toNumerals(text, numerals) : text),
    [numerals],
  );

  // Every tag keeps an identity while the list around it changes, so the chip of a tag is the same
  // element after another is added or removed before it.
  const problemOf = React.useCallback(
    (tag: string): string | null => {
      const length = [...tag].length;
      if (minLength !== undefined && length < minLength) return "short";
      if (maxLength !== undefined && length > maxLength) return "long";
      if (pattern !== undefined) {
        // A copy without the flags that remember a position, so one tag does not change the next.
        const expression =
          typeof pattern === "string"
            ? new RegExp(pattern)
            : new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ""));
        if (!expression.test(tag)) return "pattern";
      }
      const verdict = validate?.(tag);
      if (verdict === false) return "invalid";
      if (typeof verdict === "string" && verdict) return verdict;
      return null;
    },
    [minLength, maxLength, pattern, validate],
  );
  const tags = React.useMemo<Tag[]>(() => {
    // A tag is told apart by its text and by how many of the same text come before it, so it keeps
    // its chip while others are added or taken out around it.
    const seen = new Map<string, number>();
    return sources.map((source) => {
      const text = valueOf(source);
      const nth = seen.get(text) ?? 0;
      seen.set(text, nth + 1);
      return {
        id: `okui-tag-${nth}-${text}`,
        value: text,
        label: labelOf(source),
        source,
        problem: problemOf(text),
      };
    });
  }, [sources, problemOf]);
  const hasProblem = tags.some((tag) => tag.problem);

  // Tags are objects when the ones there are objects, or, for an empty field, when the suggestions are.
  const objects = sources.some((source) => typeof source !== "string")
    ? true
    : sources.length === 0 && (suggestions ?? []).some((item) => typeof item !== "string");

  const loader = React.useRef(loadSuggestions);
  React.useEffect(() => {
    loader.current = loadSuggestions;
  });
  const remote = useAsyncOptions<TagValue>(
    async (query, context) => [...((await loader.current?.(query, context)) ?? [])],
    { debounce: suggestionDelay, minLength: suggestionMinLength },
  );
  const asynchronous = loadSuggestions !== undefined;
  const listed: Suggestion[] = React.useMemo(() => {
    const source = asynchronous ? remote.items : (suggestions ?? []);
    return source.map((item) => ({
      value: valueOf(item),
      label: labelOf(item),
      disabled: typeof item === "string" ? undefined : item.disabled,
    }));
  }, [asynchronous, remote.items, suggestions]);
  const taken = new Set(tags.map((tag) => same(tag.value)));
  const items = allowDuplicates ? listed : listed.filter((item) => !taken.has(same(item.value)));
  const hasSuggestions = asynchronous || (suggestions?.length ?? 0) > 0;

  const feedback = useFeedback();
  const emit = (next: TagValue[], details: TagChangeDetails) => {
    if (!isControlled) setInner(next);
    onValueChange?.(next as T[], details);
    // A tag added is a choice made; one taken away is dismissed.
    if (details.added.length > 0) feedback("select", { source: "pointer" });
    else if (details.removed.length > 0) feedback("dismiss", { source: "pointer" });
  };

  const splitter = React.useMemo(() => {
    const marks = delimiters.filter(Boolean).map(escape);
    return marks.length ? new RegExp(`${marks.join("|")}|\\r?\\n`) : /\r?\n/;
  }, [delimiters]);

  // The one way a tag comes in: typed, pasted, still in the field or chosen from the list. It says what
  // it did, so a screen reader hears the result, and returns the pieces it refused and did not touch.
  const commit = (entries: readonly TagValue[], reason: TagChangeReason): string[] => {
    const working: TagValue[] = [...sources];
    const added: TagValue[] = [];
    const kept: string[] = [];
    let note: string | null = null;
    let refused = false;
    for (const entry of entries) {
      const raw = valueOf(entry).trim();
      if (!raw) continue;
      let source: TagValue = typeof entry === "string" ? raw : entry;
      const match = listed.find(
        (item) => same(item.label) === same(raw) || same(item.value) === same(raw),
      );
      if (typeof entry === "string") {
        if (!creatable && !match) {
          note = fill(messages.tagNotListed, { label: show(raw) });
          kept.push(raw);
          refused = true;
          continue;
        }
        if (objects) {
          source = match ? { value: match.value, label: match.label } : { value: raw };
        } else if (!creatable && match) {
          source = match.label;
        }
      } else if (!objects) {
        source = entry.label ?? entry.value;
      }
      const text = valueOf(source);
      const twin = allowDuplicates
        ? undefined
        : working.findIndex((tag) => same(valueOf(tag)) === same(text));
      if (twin !== undefined && twin >= 0) {
        note = fill(messages.tagDuplicate, { label: show(labelOf(source)) });
        const existing = tags.find((tag) => same(tag.value) === same(text));
        const chip = existing ? chipOf(shell, existing.id) : null;
        if (chip) nudge(chip);
        refused = true;
        continue;
      }
      if (max !== undefined && working.length >= max) {
        note = fill(messages.tagLimitReached, { max: show(String(max)) });
        kept.push(raw);
        refused = true;
        break;
      }
      if (rejectInvalid && problemOf(text)) {
        note = fill(messages.tagInvalid, { label: show(labelOf(source)) });
        kept.push(raw);
        refused = true;
        continue;
      }
      working.push(source);
      added.push(source);
    }
    const sentences: string[] = [];
    if (added.length === 1) {
      sentences.push(fill(messages.tagAdded, { label: show(labelOf(added[0]!)) }));
    } else if (added.length > 1) {
      sentences.push(fill(messages.tagsAdded, { n: show(String(added.length)) }));
    }
    if (added.length) {
      const flagged = added.find((tag) => problemOf(valueOf(tag)));
      if (flagged) sentences.push(fill(messages.tagInvalid, { label: show(labelOf(flagged)) }));
      emit(working, { reason, added, removed: [] });
      // At the limit, say so once it is reached, not only when one more is tried.
      if (max !== undefined && working.length >= max && !refused) {
        sentences.push(fill(messages.tagLimitReached, { max: show(String(max)) }));
      }
    }
    if (note) sentences.push(note);
    if (sentences.length) say(sentences.join(". "));
    if (refused && shell) nudge(shell);
    return kept;
  };

  const remove = (ids: readonly string[], reason: TagChangeReason) => {
    const gone = tags.filter((tag) => ids.includes(tag.id));
    if (!gone.length) return;
    const next = sources.filter((_, index) => !ids.includes(tags[index]!.id));
    emit(next as TagValue[], {
      reason,
      added: [],
      removed: gone.map((tag) => tag.source),
    });
    say(
      reason === "clear"
        ? messages.tagsCleared
        : fill(messages.tagRemoved, { label: show(gone[0]!.label) }),
    );
  };

  const highlighted = React.useRef(false);
  const locked = disabled || readOnly;
  const atLimit = max !== undefined && tags.length >= max;

  const onQueryChange = (next: string, details?: { composing?: boolean }) => {
    if (asynchronous) remote.setQuery(next, details);
    if (details?.composing || locked) return setText(next);
    const pieces = next.split(splitter);
    if (pieces.length < 2) return setText(next);
    // A delimiter typed, or a paste the browser let through as text: what came before it is a tag.
    const rest = pieces.pop() ?? "";
    const kept = commit(pieces, "delimiter");
    setText(kept.length ? [...kept, rest].join(" ").trimEnd() : rest);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || locked) return;
    const input = event.currentTarget;
    if (event.key === "Enter" && addOnEnter) {
      if (highlighted.current) return;
      const typed = input.value.trim();
      if (!typed) return;
      event.preventDefault();
      const kept = commit([typed], "enter");
      setText(kept.join(" "));
      if (asynchronous) remote.setQuery(kept.join(" "));
      return;
    }
    // The first Backspace in an empty field selects the last tag, and the second one, now on the tag
    // itself, removes it.
    if (
      event.key === "Backspace" &&
      input.value === "" &&
      input.selectionStart === 0 &&
      tags.length
    ) {
      event.preventDefault();
      const last = tags.at(-1);
      chipOf(shell, last!.id)?.focus();
      return;
    }
    if (event.key === "Home" && input.selectionStart === 0 && input.selectionEnd === 0) {
      const first = tags[0];
      if (first) {
        event.preventDefault();
        chipOf(shell, first.id)?.focus();
      }
    }
  };

  const onPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    if (locked) return;
    const pasted = event.clipboardData.getData("text");
    if (!splitter.test(pasted)) return;
    event.preventDefault();
    const input = event.currentTarget;
    const before = input.value.slice(0, input.selectionStart ?? input.value.length);
    const after = input.value.slice(input.selectionEnd ?? input.value.length);
    commit(`${before}${pasted}${after}`.split(splitter), "paste");
    setText("");
    if (asynchronous) remote.setQuery("");
  };

  const onBlur = (event: React.FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget as HTMLElement | null;
    if (next && (shell?.contains(next) || next.closest("[data-tag-popup]"))) return;
    setFocused(false);
    if (addOnBlur && !locked && text.trim()) {
      const kept = commit([text], "blur");
      setText(kept.join(" "));
    }
  };

  const collapsed = maxVisible !== undefined && !focused && tags.length > maxVisible;
  const shown = collapsed ? tags.slice(0, maxVisible) : tags;
  const hidden = tags.length - shown.length;
  const shellLabel = ariaLabel ?? messages.tagInputLabel;
  const showInvalid = invalid || hasProblem;
  // A tag that failed a check is named with the sentence for it: the message the check gave, or the
  // general one when the check only said no.
  const CODES = ["short", "long", "pattern", "invalid"];
  const describe = (tag: Tag) =>
    !tag.problem
      ? show(tag.label)
      : CODES.includes(tag.problem)
        ? fill(messages.tagInvalid, { label: show(tag.label) })
        : `${show(tag.label)}: ${tag.problem}`;

  // The list of values the rest of the page reads: one entry for each tag, or the tags joined.
  const hiddenInputs =
    name && !disabled ? (
      submitSeparator !== undefined ? (
        <input
          type="hidden"
          name={name}
          form={form}
          value={tags.map((tag) => tag.value).join(submitSeparator)}
        />
      ) : (
        tags.map((tag) => (
          <input key={tag.id} type="hidden" name={name} form={form} value={tag.value} />
        ))
      )
    ) : null;

  const exact = listed.some((item) => same(item.label) === same(text));
  const offer = creatable && hasSuggestions && !!text.trim() && !exact;

  const end = (
    <span
      className="relative z-10 ms-auto flex shrink-0 items-center gap-1 self-start"
      style={{ height: innerSide(size) }}
    >
      {loading || remote.status === "loading" ? (
        <Loader aria-hidden size="sm" className="[--ok-loader-size:1rem]" />
      ) : null}
      {showCount && max !== undefined ? (
        <span
          className={cn(
            "px-1 text-xs text-muted-foreground tabular-nums",
            atLimit && "text-foreground",
          )}
        >
          {show(`${tags.length}/${max}`)}
        </span>
      ) : null}
      {clearable && !locked ? (
        <ComboboxClear
          aria-label={messages.clearSelection}
          style={endButtonStyle(size)}
          className={FIELD_BUTTON}
          onClick={() =>
            remove(
              tags.map((tag) => tag.id),
              "clear",
            )
          }
        >
          <Icon icon={CloseIcon} className="size-3.5" />
        </ComboboxClear>
      ) : null}
      {endContent}
    </span>
  );

  return (
    <Combobox
      multiple
      value={tags}
      onValueChange={(next: unknown[], details: { reason?: string }) => {
        const kept = new Set(
          next
            .filter((entry): entry is Tag => typeof (entry as Tag).id === "string")
            .map((entry) => entry.id),
        );
        const gone = tags.filter((tag) => !kept.has(tag.id)).map((tag) => tag.id);
        if (gone.length) {
          return remove(gone, details.reason === "clear-press" ? "clear" : "remove");
        }
        // A suggestion that is chosen arrives as its value, from the items the list was given.
        const chosen = next
          .filter((entry) => !isTag(entry as Tag | Suggestion | string))
          .map((entry) =>
            typeof entry === "string"
              ? listed.find((item) => item.value === entry)
              : (entry as Suggestion),
          )
          .filter((entry): entry is Suggestion => entry !== undefined);
        if (chosen.length) {
          commit(
            chosen.map((entry) =>
              objects ? { value: entry.value, label: entry.label } : entry.label,
            ),
            "suggestion",
          );
        }
      }}
      itemToValue={identityOf}
      itemToLabel={(entry: Tag | Suggestion | string) =>
        typeof entry === "string" ? entry : entry.label
      }
      isItemEqualToValue={(a: Tag | Suggestion | string, b: Tag | Suggestion | string) =>
        a === b || (identityOf(a) === identityOf(b) && isTag(a) && isTag(b))
      }
      query={text}
      onQueryChange={onQueryChange}
      items={hasSuggestions ? items : undefined}
      filter={asynchronous ? false : "contains"}
      status={asynchronous ? remote.status : undefined}
      autoHighlight={creatable ? false : true}
      maxSelected={max}
      disabled={disabled}
      readOnly={readOnly}
      open={hasSuggestions ? undefined : false}
      onHighlight={(item: unknown) => {
        highlighted.current = item !== null;
      }}
      announcement={(change: { type: string; count?: number; loading?: boolean }) =>
        change.type === "results"
          ? change.loading
            ? messages.loading
            : change.count === 0
              ? messages.noResults
              : fill(messages.resultsCount, { n: show(String(change.count ?? 0)) })
          : null
      }
    >
      <div
        {...rest}
        ref={setShell}
        role="group"
        aria-label={shellLabel}
        data-slot="tag-input"
        data-variant={variant}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        onFocus={() => setFocused(true)}
        onBlur={onBlur}
        // A press on the padding or between the chips goes to the text, as on any text field.
        onPointerDown={(event) => {
          const field = event.currentTarget;
          if (
            event.target === field ||
            event.target === field.querySelector("[data-slot=combobox-chips]")
          ) {
            event.preventDefault();
            field.querySelector("input")?.focus();
          }
        }}
        className={cn(
          SHELL,
          SHELL_SIZE[size],
          VARIANT[variant],
          fieldFocus("within", variant, { focusRing, focusLine }),
          fullWidth ? "w-full" : "w-80",
          className,
        )}
      >
        {startContent ? (
          <span
            className="flex shrink-0 items-center self-start text-muted-foreground ps-[7px]"
            style={{ height: innerSide(size) }}
          >
            {startContent}
          </span>
        ) : null}
        <ComboboxChips className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          <LazyMotion features={features}>
            <AnimatePresence initial={false}>
              {shown.map((tag) => (
                <ComboboxChip
                  key={tag.id}
                  value={tag}
                  render={(props) => (
                    <m.div
                      {...props}
                      // A tag grows in from a little smaller and fades; one that goes shrinks to nothing
                      // so the ones after it slide up instead of jumping. Under reduced motion neither
                      // moves: the tag is there or it is not.
                      initial={reduced ? false : { opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        reduced
                          ? { opacity: 0, transition: { duration: 0 } }
                          : { opacity: 0, scale: 0.85, width: 0, marginInlineEnd: "-0.25rem" }
                      }
                      transition={{ duration: reduced ? 0 : DURATION.swapIn, ease: EASE_OUT }}
                    />
                  )}
                  data-invalid={tag.problem ? "" : undefined}
                  title={tag.problem && !CODES.includes(tag.problem) ? tag.problem : undefined}
                  aria-label={describe(tag)}
                  style={{ borderRadius: chipRadius(size) }}
                  className={cn(CHIP, CHIP_SIZE[size], locked && "pe-2")}
                >
                  <span className="truncate">{show(tag.label)}</span>
                  {locked ? null : (
                    <ComboboxChipRemove
                      aria-label={fill(messages.removeChip, { label: show(tag.label) })}
                      style={{ borderRadius: removeRadius(size) }}
                      className={cn(CHIP_REMOVE, REMOVE_SIZE[size])}
                    >
                      <Icon icon={CloseIcon} className="size-3" />
                    </ComboboxChipRemove>
                  )}
                </ComboboxChip>
              ))}
            </AnimatePresence>
          </LazyMotion>
          {hidden > 0 ? (
            <button
              type="button"
              aria-label={fill(messages.tagsHiddenMore, { n: show(String(hidden)) })}
              style={{ borderRadius: chipRadius(size) }}
              className={cn(MORE, CHIP_SIZE[size])}
              onClick={() => shell?.querySelector("input")?.focus()}
            >
              +{show(String(hidden))}
            </button>
          ) : null}
          <ComboboxInput
            id={id}
            aria-label={ariaLabel}
            aria-invalid={showInvalid || undefined}
            data-invalid={showInvalid ? "" : undefined}
            placeholder={tags.length ? undefined : (placeholder ?? messages.tagInputPlaceholder)}
            maxLength={maxLength}
            required={required && tags.length === 0}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            className={cn(
              INPUT,
              INPUT_SIZE[size],
              // While the field rests with tags hidden, the text has no room to take, so it does not
              // push a row of its own under them.
              collapsed && "w-0 min-w-0 flex-none px-0",
            )}
          />
        </ComboboxChips>
        {end}
        {hiddenInputs}
        <span role="status" aria-live="polite" className="sr-only">
          {said}
        </span>
      </div>
      {hasSuggestions ? (
        <ComboboxContent
          anchor={shell ?? undefined}
          sideOffset={6}
          align="start"
          collisionPadding={8}
          data-tag-popup=""
          data-variant={variant}
          className={cn(POPUP, POPUP_LOOK_FLAT[variant], depth && LIT_EDGE[variant])}
        >
          <ComboboxStatus className="sr-only">
            {(status: { loading?: boolean; count?: number }) =>
              status.loading ? messages.loading : null
            }
          </ComboboxStatus>
          <ComboboxEmpty className="px-3 py-3 text-center text-sm text-muted-foreground empty:hidden">
            {(state: { empty: boolean; loading?: boolean }) =>
              state.empty && !state.loading && !offer ? messages.noResults : null
            }
          </ComboboxEmpty>
          <ComboboxList className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
            {(listState: { items: unknown }) => (
              <>
                {(listState.items as Suggestion[]).map((item) => (
                  <ComboboxItem
                    key={item.value}
                    value={item.value}
                    label={item.label}
                    disabled={item.disabled}
                    className={ROW}
                  >
                    <ComboboxItemText className="min-w-0 flex-1 truncate [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-inherit">
                      {show(item.label)}
                    </ComboboxItemText>
                  </ComboboxItem>
                ))}
                {offer ? (
                  <ComboboxCreate
                    minLength={1}
                    onCreate={(query: string) => {
                      const kept = commit([query], "suggestion");
                      setText(kept.join(" "));
                    }}
                    className={ROW}
                  >
                    {(createState: { query: string }) => (
                      <>
                        <Icon icon={AddIcon} className="size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1 truncate">
                          {fill(messages.tagCreate, { label: show(createState.query.trim()) })}
                        </span>
                      </>
                    )}
                  </ComboboxCreate>
                ) : null}
              </>
            )}
          </ComboboxList>
        </ComboboxContent>
      ) : null}
    </Combobox>
  );
}

export { TagInput };
