// SPDX-License-Identifier: Apache-2.0
"use client";

import type { TokenCodec, TokenInputController } from "@ui-sdk/react/token-input";
import * as React from "react";

import {
  MentionInput,
  type MentionInputProps,
  type MentionOption,
  type MentionTrigger,
} from "@/components/okui/mention-input";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuHint,
  TriggerMenuInput,
  type TriggerDefinition,
  type TriggerMenuController,
  type TriggerMenuData,
  type TriggerMenuProps,
} from "@/components/okui/trigger-menu";
import type { FieldVariant } from "@/hooks/okui/use-field-look";
import type { MentionValue } from "@/lib/okui/mentions";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type Tone = "neutral" | "info" | "success" | "warning" | "danger";

/** One suggestion a token trigger lists: a person, a channel, a record. */
export type FieldTriggerOption = MentionOption;

/**
 * Suggestions fetched while someone types, once typing pauses. It is given the query and a
 * `signal` that a newer query aborts. A text trigger may return plain strings; a token trigger
 * returns options with a `value` and a `label`.
 */
export type FieldTriggerLoader = (
  query: string,
  context: { signal: AbortSignal },
) =>
  | TriggerMenuData
  | FieldTriggerOption[]
  | string[]
  | Promise<TriggerMenuData | FieldTriggerOption[] | string[]>;

type TriggerRule = Pick<
  TriggerDefinition,
  "boundary" | "filter" | "spaces" | "pattern" | "maxLength"
>;

/**
 * One trigger on an Input or a Textarea. `char` opens the list. `insert` is `"text"` (the default):
 * choosing a suggestion writes characters. `"token"` writes a mention that keeps its id.
 */
export type FieldTrigger = TriggerRule & {
  /** The text that starts a match: `"@"`, `"/"`, `"#"`. */
  char: string;
  /** The suggestions as data, or a loader given the query and an `AbortSignal`. */
  items?: TriggerMenuData | FieldTriggerOption[] | FieldTriggerLoader;
  /**
   * What a choice becomes. `"text"` inserts characters. `"token"` inserts a mention that moves,
   * deletes and copies as one piece and keeps the option's `value` as its id.
   */
  insert?: "text" | "token";
  /** The kind of mention a token trigger makes. Unique among the token triggers. */
  type?: string;
  /** The color of a token mention in the text. `info` unless set. */
  tone?: Tone;
  /** Draws a round avatar before each token suggestion: the photo, else the initials. */
  avatars?: boolean;
  /** What screen readers say after the label of a token mention, such as "person". */
  description?: string;
  /** What replaces the trigger and the query, for a text trigger. */
  insertText?: TriggerDefinition["insert"];
};

/** Extra behavior of a field that has `triggers`. */
export type FieldTriggerProps = {
  /** Characters that open a list of suggestions at the caret. */
  triggers?: FieldTrigger[];
  /** Called when a trigger suggestion is chosen, with its value and selection details. */
  onTriggerSelect?: TriggerMenuProps["onSelect"];
  /** Highlights the first match, so Enter and Tab choose it. On for a Textarea, off for an Input. */
  autoHighlight?: boolean;
  /** Whether the arrow keys wrap from the last item to the first. */
  loop?: boolean;
  /** Reopens a match dismissed with Escape. `"ctrl+space"` unless set. */
  triggerShortcut?: string;
  /** Whether Escape and a press outside can close the list. */
  dismissible?: boolean;
  /** Hears a refused dismissal. */
  onDismissAttempt?: TriggerMenuProps["onDismissAttempt"];
  /** Controls whether the list is open. */
  open?: boolean;
  /** Hears a change of the list's open state. */
  onOpenChange?: TriggerMenuProps["onOpenChange"];
  /** Runs once the list has finished opening or closing. */
  onOpenChangeComplete?: TriggerMenuProps["onOpenChangeComplete"];
  /** Runs when the text after the trigger changes. */
  onQueryChange?: TriggerMenuProps["onQueryChange"];
  /**
   * Opens, closes and inserts from anywhere. A text trigger takes `createTriggerMenuController`.
   * A token trigger takes `createMentionController`, and `menuController` opens its list.
   */
  controller?: TriggerMenuController | TokenInputController;
  /** Runs on Enter (or Command and Enter), unless a list is open. Text triggers receive the text;
   * token triggers receive the mentions. */
  onSubmit?: ((value: string, details?: unknown) => void) | ((value: MentionValue) => void);
  /** What screen readers hear once an `onTriggerSelect` promise has been pending for a second. */
  pendingAnnouncement?: string;
  /** Where the list sits relative to the caret. `"bottom"` unless set. */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  /** How the list lines up with the caret. `"start"` unless set. */
  align?: "start" | "center" | "end";
  sideOffset?: number;
  alignOffset?: number;
  collisionPadding?: number;
  /** Positions the list against another element, such as the whole field. */
  anchor?: React.ComponentProps<typeof TriggerMenuContent>["anchor"];
  keepMounted?: boolean;
  /** Keeps the list open with a message when nothing matches. Off for text, on for tokens. */
  empty?: boolean | React.ReactNode;
  /** The text and its mentions, when a trigger inserts tokens. */
  mentions?: MentionValue;
  defaultMentions?: MentionValue;
  onMentionsChange?: MentionInputProps["onValueChange"];
  onMentionAdd?: MentionInputProps["onMentionAdd"];
  maxMentions?: number;
  allowDuplicates?: boolean;
  removable?: boolean;
  tokenDeletion?: MentionInputProps["tokenDeletion"];
  codec?: TokenCodec;
  copy?: MentionInputProps["copy"];
  menuController?: TriggerMenuController;
  minRows?: number;
  maxRows?: number;
  variant?: FieldVariant;
  focusRing?: boolean;
  focusLine?: boolean;
  size?: Size;
  fullWidth?: boolean;
};

function tokenMode(triggers: FieldTrigger[]): boolean {
  return triggers.some((trigger) => trigger.insert === "token");
}

function asMentionTriggers(triggers: FieldTrigger[]): MentionTrigger[] {
  return triggers.map((trigger) => {
    const items = trigger.items;
    return {
      char: trigger.char,
      type: trigger.type ?? trigger.char,
      items: (typeof items === "function" || Array.isArray(items)
        ? items
        : []) as MentionTrigger["items"],
      tone: trigger.tone,
      avatars: trigger.avatars,
      description: trigger.description,
      boundary: trigger.boundary,
      filter: trigger.filter,
      spaces: trigger.spaces,
      pattern: trigger.pattern,
      maxLength: trigger.maxLength,
    };
  });
}

function asTextTriggers(triggers: FieldTrigger[]): TriggerDefinition[] {
  return triggers.map((trigger) => {
    const { insert: _insert, insertText, tone: _tone, avatars: _avatars, ...rest } = trigger;
    void [_insert, _tone, _avatars];
    return {
      ...rest,
      insert: insertText,
    } as TriggerDefinition;
  });
}

type Shared = FieldTriggerProps & {
  multiline: boolean;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  name?: string;
  required?: boolean;
  alwaysLeft?: boolean;
  ref?: React.Ref<HTMLTextAreaElement | HTMLInputElement>;
  submitShortcut?: "enter" | "mod+enter";
  onSubmit?: ((value: string) => void) | MentionInputProps["onSubmit"];
  onValueChange?: (value: string) => void;
  value?: string;
  defaultValue?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
};

/**
 * An Input or a Textarea with `triggers`: the list opens at the caret, and a choice is either
 * characters or a mention, as the trigger's `insert` says.
 */
function TriggeredField({
  triggers = [],
  multiline,
  onTriggerSelect,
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
  value,
  defaultValue,
  onValueChange,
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
  variant,
  focusRing,
  focusLine,
  size,
  fullWidth,
  className,
  placeholder,
  disabled,
  readOnly,
  id,
  name,
  required,
  alwaysLeft,
  ref,
  submitShortcut,
  onSubmit,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-invalid": ariaInvalid,
  ...rest
}: Shared & Record<string, unknown>) {
  if (tokenMode(triggers)) {
    const mentionSubmit = onSubmit as MentionInputProps["onSubmit"] | undefined;
    return (
      <MentionInput
        {...(rest as object)}
        triggers={asMentionTriggers(triggers)}
        value={mentions}
        defaultValue={defaultMentions}
        onValueChange={onMentionsChange}
        onSubmit={mentionSubmit}
        onMentionAdd={onMentionAdd}
        maxMentions={maxMentions}
        allowDuplicates={allowDuplicates}
        removable={removable}
        tokenDeletion={tokenDeletion}
        codec={codec}
        copy={copy}
        controller={controller as MentionInputProps["controller"]}
        menuController={
          menuController ??
          (controller && "open" in controller ? (controller as TriggerMenuController) : undefined)
        }
        multiline={multiline}
        minRows={minRows}
        maxRows={maxRows}
        variant={variant}
        focusRing={focusRing}
        focusLine={focusLine}
        size={size}
        fullWidth={fullWidth}
        className={className}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        id={id}
        name={name}
        required={required}
        ref={ref as never}
        submitShortcut={submitShortcut}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-invalid={ariaInvalid}
      />
    );
  }

  const highlight = autoHighlight ?? multiline;
  const showEmpty = empty !== undefined && empty !== false;

  return (
    <TriggerMenu
      triggers={asTextTriggers(triggers)}
      onSelect={onTriggerSelect}
      autoHighlight={highlight}
      loop={loop}
      shortcut={triggerShortcut}
      dismissible={dismissible}
      onDismissAttempt={onDismissAttempt}
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      onQueryChange={onQueryChange}
      controller={controller as TriggerMenuController | undefined}
      pendingAnnouncement={pendingAnnouncement}
      variant={variant}
      focusRing={focusRing}
      size={size}
    >
      <TriggerMenuInput
        {...(rest as object)}
        multiline={multiline}
        variant={variant}
        focusRing={focusRing}
        size={size}
        fullWidth={fullWidth}
        alwaysLeft={alwaysLeft}
        className={className}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        id={id}
        name={name}
        required={required}
        ref={ref as never}
        value={value}
        defaultValue={defaultValue}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-invalid={ariaInvalid}
        {...({ onValueChange, submitShortcut, onSubmit } as object)}
      />
      <TriggerMenuHint />
      {side !== undefined ||
      align !== undefined ||
      sideOffset !== undefined ||
      alignOffset !== undefined ||
      collisionPadding !== undefined ||
      anchor !== undefined ||
      keepMounted !== undefined ||
      showEmpty ? (
        <TriggerMenuContent
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          anchor={anchor as never}
          keepMounted={keepMounted}
        >
          {showEmpty ? (
            <TriggerMenuEmpty>{typeof empty === "boolean" ? undefined : empty}</TriggerMenuEmpty>
          ) : null}
        </TriggerMenuContent>
      ) : null}
    </TriggerMenu>
  );
}

/** A Textarea with `triggers`. */
export function TriggeredTextarea(props: Omit<Shared, "multiline"> | Record<string, unknown>) {
  return <TriggeredField {...(props as Omit<Shared, "multiline">)} multiline />;
}

/** An Input with `triggers`. */
export function TriggeredInput(props: Omit<Shared, "multiline"> | Record<string, unknown>) {
  return <TriggeredField {...(props as Omit<Shared, "multiline">)} multiline={false} />;
}

export type { MentionValue, TriggerMenuData };
