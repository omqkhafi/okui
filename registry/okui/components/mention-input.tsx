// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  TokenInput as TokenInputPrimitive,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  createTokenInputController,
  defaultCodec,
  fromText,
  toLabel,
  toText,
  type Token,
  type TokenCodec,
  type TokenInputController,
  type TokenInputProps as TokenInputPrimitiveProps,
  type TokenInputValue,
  type TokenInputValueChangeDetails,
} from "@ui-sdk/react/token-input";
import * as React from "react";

import { Avatar, AvatarFallback, AvatarImage, getInitials } from "@/components/okui/avatar";
import { Icon, SourceIcon, type IconSource } from "@/components/okui/icon";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuItem,
  TriggerMenuItemHint,
  TriggerMenuItemIcon,
  TriggerMenuList,
  createTriggerMenuController,
  type TriggerDefinition,
  type TriggerMenuController,
} from "@/components/okui/trigger-menu";
import { useFlatFieldLook, type FlatVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  CHIP_BOX,
  CHIP_REMOVE_BOX,
  chipSize,
  controlSize,
  FIELD_BOX,
  fieldFocus,
  fieldStep,
} from "@/lib/okui/control";
import { CloseIcon } from "@/lib/okui/icons/close";
import { TONE as RECIPE } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type Tone = "neutral" | "info" | "success" | "warning" | "danger";

// ---------------------------------------------------------------------------------------------
// The value.
// ---------------------------------------------------------------------------------------------

/**
 * One mention in the text. `start` and `end` are offsets into `MentionValue.text`, which holds the
 * mention as it reads: the trigger and the label, such as `@Maya Chen`. `type` is the `type` of the
 * trigger it came from, and `id` is the `value` of the option that was chosen.
 */
type Mention = {
  type: string;
  id: string;
  label: string;
  start: number;
  end: number;
};

/** What a MentionInput holds: the text as it reads, and the mentions in it, in order. */
type MentionValue = {
  text: string;
  mentions: Mention[];
};

/** One thing that can be mentioned: a person, a channel, a record. */
type MentionOption = {
  /** What identifies it, kept in the mention as its `id`. */
  value: string;
  /** What reads in the text and in the list, and what typing matches. */
  label: string;
  /** A second line under the label in the list: a role, a handle, a count. */
  description?: string;
  /** The photo of a person, for a trigger with `avatars`. */
  avatar?: string;
  /** An icon in front of the row, instead of an avatar. */
  icon?: IconSource;
  /** More words that typing matches. */
  keywords?: string[];
  /** Keeps it in the list without letting it be chosen. */
  disabled?: boolean;
};

/**
 * Suggestions fetched while someone types, once typing pauses. It is given the query and a
 * `signal` that a newer query aborts, so a request that is no longer wanted can be cancelled.
 */
type MentionLoader = (
  query: string,
  context: { signal: AbortSignal },
) => MentionOption[] | Promise<MentionOption[]>;

// What a trigger already says about when it matches and how typing narrows its suggestions.
type TriggerRule = Pick<
  TriggerDefinition,
  "boundary" | "filter" | "spaces" | "pattern" | "maxLength"
>;

// A suggestion as the rows read it: the option, and what the trigger and the field add to it.
type Row = MentionOption & { avatars?: boolean; taken?: boolean; full?: boolean };

/** What one trigger character lists, and how what it inserts looks. */
type MentionTrigger = TriggerRule & {
  /** The character that opens the list: `"@"`, `"#"`. */
  char: string;
  /** The kind of mention it makes. Unique among the triggers: it is what a mention remembers. */
  type: string;
  /** The suggestions as data, or a loader given the query and an `AbortSignal`. */
  items: MentionOption[] | MentionLoader;
  /** The color of the mention in the text. `info` unless set. */
  tone?: Tone;
  /** Draws a round avatar before each suggestion: the photo, else the initials. */
  avatars?: boolean;
  /** What screen readers say after the label of a mention of this kind, such as "person". */
  description?: string;
};

const key = (type: string, id: string) => `${type}\u0000${id}`;

/**
 * Turns the value of the field into text and mentions. `charOf` gives the trigger of a mention's
 * type, so each mention reads as it does in the field. Mention ids are kept: a value read back
 * through `fromMentionValue` has the same mentions.
 */
function toMentionValue(
  value: TokenInputValue,
  charOf: (type: string) => string = () => "@",
): MentionValue {
  let text = "";
  const mentions: Mention[] = [];
  for (const segment of value) {
    if (typeof segment === "string") {
      text += segment;
      continue;
    }
    const start = text.length;
    text += charOf(segment.type) + segment.label;
    mentions.push({
      type: segment.type,
      id: segment.value,
      label: segment.label,
      start,
      end: text.length,
    });
  }
  return { text, mentions };
}

/**
 * Turns a value into the segments the field edits. A mention whose range is outside the text, or
 * inside another one, stays as the plain text it covers.
 */
function fromMentionValue(value: MentionValue | undefined): TokenInputValue {
  if (!value) return [];
  const { text, mentions } = value;
  const ordered = [...mentions].sort((a, b) => a.start - b.start);
  const segments: TokenInputValue = [];
  let cursor = 0;
  for (const mention of ordered) {
    if (mention.start < cursor || mention.end > text.length || mention.end <= mention.start) {
      continue;
    }
    if (mention.start > cursor) segments.push(text.slice(cursor, mention.start));
    segments.push({ type: mention.type, value: mention.id, label: mention.label });
    cursor = mention.end;
  }
  if (cursor < text.length) segments.push(text.slice(cursor));
  return segments;
}

/**
 * The value as text to store or send. Each mention is written as `[@label](type:id)` unless you
 * give a `format`, so the names can change and the ids still say who was meant. `codec` is the
 * form the field itself uses for `name`, the clipboard and `fromText`.
 */
function serializeMentions(
  value: MentionValue,
  options: { format?: (mention: Mention) => string; codec?: TokenCodec } = {},
): string {
  const { format, codec = defaultCodec } = options;
  if (!format) return toText(fromMentionValue(value), codec);
  let out = "";
  let cursor = 0;
  for (const mention of [...value.mentions].sort((a, b) => a.start - b.start)) {
    if (mention.start < cursor || mention.end > value.text.length) continue;
    out += value.text.slice(cursor, mention.start) + format(mention);
    cursor = mention.end;
  }
  return out + value.text.slice(cursor);
}

/** Text from `serializeMentions` back into a value, given the trigger of each type. */
function parseMentions(
  text: string,
  charOf: (type: string) => string = () => "@",
  codec: TokenCodec = defaultCodec,
): MentionValue {
  return toMentionValue(fromText(text, codec), charOf);
}

const sameMentions = (a: MentionValue, b: MentionValue) =>
  a === b ||
  (a.text === b.text &&
    a.mentions.length === b.mentions.length &&
    a.mentions.every((mention, index) => {
      const other = b.mentions[index]!;
      return (
        mention.type === other.type &&
        mention.id === other.id &&
        mention.label === other.label &&
        mention.start === other.start &&
        mention.end === other.end
      );
    }));

const tokensIn = (value: TokenInputValue): Token[] =>
  value.filter((segment): segment is Token => typeof segment !== "string");

// ---------------------------------------------------------------------------------------------
// Looks.
// ---------------------------------------------------------------------------------------------

// The field is an element that is not a text control: the box is the element (`FIELD_BOX`, the two
// flat looks of every field), and a mention is a part of its content.
//
// Component tokens (rule 13), set on the field and read by the mentions inside it, written in full so
// Tailwind finds each class:
//   --ok-mention-input-chip   the height of a mention: one line of the chip text, a step under the
//                             field's, so it sits inside a line without making it taller
//   --ok-mention-input-tone   the role color of a mention's tone, which its selection mark and its
//                             dashed mark (a mention that did not resolve) are drawn in
const CHIP_LINE: Record<Size, string> = {
  xs: "[--ok-mention-input-chip:calc(var(--ok-chip-xs-text)*var(--ok-chip-xs-leading))]",
  sm: "[--ok-mention-input-chip:calc(var(--ok-chip-sm-text)*var(--ok-chip-sm-leading))]",
  default: "[--ok-mention-input-chip:calc(var(--ok-chip-md-text)*var(--ok-chip-md-leading))]",
  lg: "[--ok-mention-input-chip:calc(var(--ok-chip-lg-text)*var(--ok-chip-lg-leading))]",
  xl: "[--ok-mention-input-chip:calc(var(--ok-chip-xl-text)*var(--ok-chip-xl-leading))]",
  "2xl": "[--ok-mention-input-chip:calc(var(--ok-chip-2xl-text)*var(--ok-chip-2xl-leading))]",
};

// Several lines: the minimum grows with the size as a Textarea's does, from `--ok-textarea-min`, and
// the top and bottom padding lines the first line up with the one of a one-line field. Where the text
// is below 16px it is 16px on a narrow screen, so a phone does not zoom in when the field is focused.
const AREA_SIZE: Record<Size, string> = {
  xs: "min-h-[calc(var(--ok-textarea-min)*0.75)] py-1 max-md:text-base",
  sm: "min-h-[calc(var(--ok-textarea-min)*0.875)] py-1 max-md:text-base",
  default: "min-h-(--ok-textarea-min) py-1.5 max-md:text-base",
  lg: "min-h-[calc(var(--ok-textarea-min)*1.25)] py-2 max-md:text-base",
  xl: "min-h-[calc(var(--ok-textarea-min)*1.5)] py-2",
  "2xl": "min-h-[calc(var(--ok-textarea-min)*1.75)] py-2.5",
};

// One line: the height of the size, and a line as high as the box, so the text sits in the middle of
// it as it does in an Input. The Arabic line height is the same (`ok-text` reads it from
// `--ok-step-leading-ar`), so the box is the height of its token in both scripts.
const LINE_SIZE: Record<Size, string> = {
  xs: "h-(--ok-control-xs) leading-(--ok-control-xs) [--ok-step-leading-ar:var(--ok-control-xs)] max-md:text-base",
  sm: "h-(--ok-control-sm) leading-(--ok-control-sm) [--ok-step-leading-ar:var(--ok-control-sm)] max-md:text-base",
  default:
    "h-(--ok-control-md) leading-(--ok-control-md) [--ok-step-leading-ar:var(--ok-control-md)] max-md:text-base",
  lg: "h-(--ok-control-lg) leading-(--ok-control-lg) [--ok-step-leading-ar:var(--ok-control-lg)] max-md:text-base",
  xl: "h-(--ok-control-xl) leading-(--ok-control-xl) [--ok-step-leading-ar:var(--ok-control-xl)]",
  "2xl":
    "h-(--ok-control-2xl) leading-(--ok-control-2xl) [--ok-step-leading-ar:var(--ok-control-2xl)]",
};

// A mention is a soft fill of its tone with the tone as ink, the recipe every status uses (lib/tone.ts),
// so it keeps its contrast in both modes. It sits in the text: as high as one line of its own text
// (so it never makes the line taller), its corners the field's less the room around it. Selected, it
// steps one fill deeper and takes an outline in its tone; one that did not resolve has a dashed one.
const CHIP = [
  "mx-px inline-flex h-(--ok-mention-input-chip) max-w-full items-center gap-1 align-baseline [unicode-bidi:isolate]",
  "px-1.5 font-medium whitespace-nowrap",
  "transition-[background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "data-selected:bg-(--ok-fill-3) data-selected:outline-2 data-selected:outline-solid data-selected:outline-(--ok-mention-input-tone)",
  "data-pending:opacity-(--ok-disabled-opacity) data-unresolved:outline-1 data-unresolved:-outline-offset-1 data-unresolved:outline-dashed data-unresolved:outline-(--ok-mention-input-tone)",
].join(" ");

const TONE: Record<Tone, string> = {
  neutral: `${RECIPE.neutral.soft} [--ok-mention-input-tone:var(--foreground)]`,
  info: `${RECIPE.info.soft} [--ok-mention-input-tone:var(--info)]`,
  success: `${RECIPE.success.soft} [--ok-mention-input-tone:var(--success)]`,
  warning: `${RECIPE.warning.soft} [--ok-mention-input-tone:var(--warning)]`,
  danger: `${RECIPE.destructive.soft} [--ok-mention-input-tone:var(--danger)]`,
};

// ---------------------------------------------------------------------------------------------
// The field.
// ---------------------------------------------------------------------------------------------

type MentionInputProps = Omit<
  TokenInputPrimitiveProps,
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "onSubmit"
  | "children"
  | "renderToken"
  | "className"
  | "controller"
> & {
  /** What each trigger character lists. See `MentionTrigger`. */
  triggers: MentionTrigger[];
  /** The text and its mentions. Pass it to control the field. */
  value?: MentionValue;
  /** The text and mentions at first, when the field holds its own. A form reset returns to it. */
  defaultValue?: MentionValue;
  /**
   * Runs when typing, pasting, choosing, deleting or undoing changes the value, with the text and
   * its mentions. `details.reason` says why, `details.removed` lists the mentions that went, and
   * `details.cancel()` stops the change.
   */
  onValueChange?: (value: MentionValue, details: TokenInputValueChangeDetails) => void;
  /** Runs on Enter (or Command and Enter with `submitShortcut="mod+enter"`), unless a list is open. */
  onSubmit?: (value: MentionValue) => void;
  /** Runs once a suggestion has been chosen and is in the text. */
  onMentionAdd?: (mention: Mention) => void;
  /** Reads, inserts, clears and focuses the field from anywhere. */
  controller?: TokenInputController;
  /** Opens a trigger's list from anywhere: `open({ trigger: "@" })`. */
  menuController?: TriggerMenuController;
  /** Several lines that grow with the text. `false` is one line: Enter submits and never adds one. */
  multiline?: boolean;
  /** The most mentions the text may hold. Past it the suggestions are disabled and a paste is refused. */
  maxMentions?: number;
  /** Lets the same one be mentioned again. Off by default: a chosen suggestion is disabled. */
  allowDuplicates?: boolean;
  /** Draws a small remove button in each mention. Backspace removes them either way. */
  removable?: boolean;
  /** The text shown while the field is empty. */
  placeholder?: string;
  /** The height of the field and of the rows of its lists. `default` unless set. */
  size?: Size;
  /** The look: `soft` (default), a fill with no edge, or `bare`, no box at all. */
  variant?: FlatVariant;
  /** Adds the soft halo around the keyboard focus mark, which is always drawn. Off by default. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
  focusLine?: boolean;
  /** Fills the width of its container. Left out, it is `20rem` wide. */
  fullWidth?: boolean;
  /** The lines a multi-line field starts with. */
  minRows?: number;
  /** The lines it grows to before it scrolls. */
  maxRows?: number;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
};

const NO_TRIGGER = "@";

/**
 * A text field where typing a trigger such as `@` or `#` suggests people or things, and choosing
 * one puts it in the text as a single mention that moves, deletes and copies as one piece. Its
 * value is the text plus a list of mentions with their ids and offsets, so a renamed person still
 * resolves, and with a `name` the field submits that text in a form.
 *
 * It is the UI SDK Token Input with a Trigger Menu in it, drawn as a Textarea, or as an Input with
 * `multiline={false}`. Suggestions narrow the way a Trigger Menu's do, ignoring case and Arabic
 * marks; a loader fetches them from a server. Name it with a Field label or an `aria-label`.
 */
function MentionInput({
  triggers,
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  onMentionAdd,
  controller,
  menuController,
  multiline = true,
  maxMentions,
  allowDuplicates = false,
  removable = false,
  placeholder,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  fullWidth = false,
  minRows,
  maxRows,
  className,
  id,
  tokenDeletion,
  codec = defaultCodec,
  getTokenDescription,
  disabled,
  readOnly,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-invalid": ariaInvalid,
  ...props
}: MentionInputProps) {
  const messages = useMessages();
  const { variant, focusRing } = useFlatFieldLook({ variant: ownVariant, focusRing: ownRing });
  const step = fieldStep(size);
  const { px, text } = controlSize(step);
  const chip = chipSize(step);
  const [ownController] = React.useState(createTokenInputController);
  const input = controller ?? ownController;
  const [ownMenu] = React.useState(createTriggerMenuController);
  const menu = menuController ?? ownMenu;
  const [notice, setNotice] = React.useState("");

  const charOf = React.useCallback(
    (type: string) => triggers.find((trigger) => trigger.type === type)?.char ?? NO_TRIGGER,
    [triggers],
  );
  const triggerOf = React.useCallback(
    (type: string) => triggers.find((trigger) => trigger.type === type),
    [triggers],
  );

  // The field edits tokens with an identity of their own. A controlled value that comes back as
  // the one the field just reported is handed back as the segments it reported, so the editor is
  // not told that every mention was replaced by a new one.
  const [reported, setReported] = React.useState<{
    mention: MentionValue;
    segments: TokenInputValue;
  }>();
  const controlled = value !== undefined;
  const segments = React.useMemo(() => {
    if (value === undefined) return undefined;
    if (reported && sameMentions(reported.mention, value)) return reported.segments;
    return fromMentionValue(value);
  }, [value, reported]);
  // Only the first value counts: after it the field holds its own.
  const [initial] = React.useState(() =>
    defaultValue ? fromMentionValue(defaultValue) : undefined,
  );

  // Who is mentioned now, for the suggestions that are already in the text and for the limit.
  const [held, setHeld] = React.useState<Token[]>(() => tokensIn(segments ?? initial ?? []));
  const current = controlled ? tokensIn(segments ?? []) : held;
  const mentioned = React.useMemo(
    () => new Set(current.map((token) => key(token.type, token.value))),
    [current],
  );
  const full = maxMentions !== undefined && current.length >= maxMentions;

  const handleChange = (next: TokenInputValue, details: TokenInputValueChangeDetails) => {
    const before = tokensIn(input.getValue());
    const after = tokensIn(next);
    const known = new Set(before.map((token) => token.id));
    const added = after.filter((token) => !known.has(token.id));

    if (!multiline && next.some((part) => typeof part === "string" && /[\r\n]/.test(part))) {
      details.cancel();
      return;
    }
    if (maxMentions !== undefined && added.length > 0 && after.length > maxMentions) {
      details.cancel();
      setNotice(messages.mentionLimit.replace("{n}", String(maxMentions)));
      return;
    }
    if (!allowDuplicates && added.length > 0) {
      const seen = new Set(before.map((token) => key(token.type, token.value)));
      const repeated = added.find((token) => {
        const id = key(token.type, token.value);
        if (seen.has(id)) return true;
        seen.add(id);
        return false;
      });
      if (repeated) {
        details.cancel();
        setNotice(messages.mentionDuplicate.replace("{name}", repeated.label));
        return;
      }
    }

    const mention = toMentionValue(next, charOf);
    setReported({ mention, segments: next });
    setNotice("");
    if (!controlled) setHeld(after);
    onValueChange?.(mention, details);
    if (added.length > 0 && onMentionAdd) {
      const fresh = new Set(added.map((token) => token.id));
      const index = tokensIn(next).findIndex((token) => fresh.has(token.id));
      const found = mention.mentions[index];
      if (found) onMentionAdd(found);
    }
  };

  const handleSubmit = onSubmit
    ? (next: TokenInputValue) => onSubmit(toMentionValue(next, charOf))
    : undefined;

  const items = React.useMemo(
    () =>
      triggers.map((trigger) => {
        const mark = (option: MentionOption): Row => {
          const taken = !allowDuplicates && mentioned.has(key(trigger.type, option.value));
          return {
            ...option,
            avatars: trigger.avatars,
            taken,
            full: full && !taken,
            disabled: option.disabled || taken || full,
          };
        };
        const source = trigger.items;
        const {
          items: _items,
          tone: _tone,
          avatars: _avatars,
          description: _description,
          ...rest
        } = trigger;
        const list =
          typeof source === "function"
            ? async (query: string, context: { signal: AbortSignal }) =>
                (await source(query, context)).map(mark)
            : source.map(mark);
        return {
          ...rest,
          items: list,
        };
      }),
    [triggers, mentioned, allowDuplicates, full],
  );

  const describe =
    getTokenDescription ??
    ((token: Token) => {
      const kind = triggerOf(token.type)?.description ?? messages.mentionKind;
      return token.status === "pending" ? `${kind}, ${messages.loading}` : kind;
    });

  const rows = minRows !== undefined || maxRows !== undefined;
  const style: React.CSSProperties | undefined =
    multiline && rows
      ? {
          minHeight: minRows !== undefined ? `calc(${minRows}lh + 0.75rem)` : undefined,
          maxHeight: maxRows !== undefined ? `calc(${maxRows}lh + 0.75rem)` : undefined,
        }
      : undefined;

  return (
    <TokenInputPrimitive
      {...props}
      value={segments}
      defaultValue={initial}
      onValueChange={handleChange}
      onSubmit={handleSubmit}
      controller={input}
      codec={codec}
      tokenDeletion={tokenDeletion}
      getTokenDescription={describe}
      disabled={disabled}
      readOnly={readOnly}
      renderToken={(token) => {
        const trigger = triggerOf(token.type);
        return (
          <TokenInputToken
            className={cn(CHIP, CHIP_BOX, chip.text, TONE[trigger?.tone ?? "info"])}
            data-trigger={trigger?.char ?? NO_TRIGGER}
          >
            <span className="min-w-0 truncate">
              {trigger?.char ?? NO_TRIGGER}
              {token.label}
            </span>
            {removable ? (
              <TokenInputTokenRemove
                className={cn(
                  "ok-hover -me-1 inline-flex size-[calc(var(--ok-mention-input-chip)-var(--ok-chip-edge)*2)] shrink-0 cursor-pointer items-center justify-center data-disabled:hidden data-readonly:hidden",
                  CHIP_REMOVE_BOX,
                )}
              >
                <Icon icon={CloseIcon} className="size-2.5" />
              </TokenInputTokenRemove>
            ) : null}
          </TokenInputToken>
        );
      }}
    >
      <TokenInputEditor
        id={id}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-invalid={ariaInvalid}
        dir="auto"
        data-variant={variant}
        data-slot="mention-input"
        style={style}
        className={cn(
          FIELD_BOX[variant],
          "block min-w-0 outline-none",
          "data-empty:[direction:inherit] data-empty:before:pointer-events-none data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)]",
          "data-readonly:cursor-default",
          fullWidth ? "w-full" : "w-80",
          text,
          CHIP_LINE[size],
          multiline
            ? "max-h-(--ok-textarea-max) overflow-y-auto break-words whitespace-pre-wrap"
            : "overflow-x-auto overflow-y-hidden whitespace-nowrap [scrollbar-width:none]",
          multiline ? AREA_SIZE[size] : LINE_SIZE[size],
          // `bare` has no box and no side padding; with the halo, `FIELD_FOCUS` gives it a box to draw on.
          variant === "soft" && px,
          fieldFocus("self", variant, { focusRing, focusLine }),
          className,
        )}
      />
      <TriggerMenu
        triggers={items as unknown as TriggerDefinition[]}
        size={size}
        controller={menu}
        autoHighlight={multiline}
      >
        <TriggerMenuContent>
          <TriggerMenuEmpty />
          <TriggerMenuList>
            {(state: { items: unknown }) =>
              (state.items as Row[]).map((option) => (
                <MentionRow key={option.value} option={option} />
              ))
            }
          </TriggerMenuList>
        </TriggerMenuContent>
      </TriggerMenu>
      <span role="status" aria-live="polite" className="sr-only">
        {notice}
      </span>
    </TokenInputPrimitive>
  );
}

function MentionRow({ option }: { option: Row }) {
  const messages = useMessages();
  return (
    <TriggerMenuItem
      value={option.value}
      label={option.label}
      keywords={option.keywords}
      disabled={option.disabled}
      className={option.description ? "py-1" : undefined}
    >
      {option.icon ? (
        <TriggerMenuItemIcon>
          <SourceIcon source={option.icon} />
        </TriggerMenuItemIcon>
      ) : option.avatars || option.avatar ? (
        <TriggerMenuItemIcon>
          <Avatar size="sm">
            {option.avatar ? <AvatarImage src={option.avatar} alt="" /> : null}
            <AvatarFallback>{getInitials(option.label)}</AvatarFallback>
          </Avatar>
        </TriggerMenuItemIcon>
      ) : null}
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{option.label}</span>
        {option.description ? (
          <span className={cn("truncate text-muted-foreground", controlSize("xs").text)}>
            {option.description}
          </span>
        ) : null}
      </span>
      {option.taken ? <TriggerMenuItemHint>{messages.mentionAdded}</TriggerMenuItemHint> : null}
      {option.full ? <TriggerMenuItemHint>{messages.mentionFull}</TriggerMenuItemHint> : null}
    </TriggerMenuItem>
  );
}

export {
  MentionInput,
  createTokenInputController as createMentionController,
  createTriggerMenuController as createMentionMenuController,
  fromMentionValue,
  parseMentions,
  serializeMentions,
  toMentionValue,
  toLabel as mentionLabel,
};
export type {
  Mention,
  MentionInputProps,
  MentionLoader,
  MentionOption,
  MentionTrigger,
  MentionValue,
  TokenInputController as MentionController,
  TriggerMenuController as MentionMenuController,
};
