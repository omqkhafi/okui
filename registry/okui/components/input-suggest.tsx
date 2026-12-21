// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@ui-sdk/react/autocomplete";
import * as React from "react";

import { useInputGroup } from "@/components/okui/input-context";
import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { controlSize } from "@/lib/okui/control";
import { SearchIcon } from "@/lib/okui/icons/search";
import {
  directionOf,
  fieldClass,
  groupedFieldClass,
  INPUT_STEP,
  INPUT_TOKENS,
  INPUT_ZOOM,
  matchSuggestions,
  SUGGEST_POPUP,
  suggestItem,
  type FieldLook,
} from "@/lib/okui/input-core";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

/** Props of a field that offers suggestions as the person types. */
export type SuggestFieldProps = Omit<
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

/**
 * A field with `suggestions`: the words that hold what is typed are offered below it. The text stays
 * free, so anything typed is a value. It is a UI SDK Autocomplete, so the keys, the focus and the
 * announcements are the list's own.
 */
export function SuggestField({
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
  const group = useInputGroup();
  const messages = useMessages();
  const [own, setOwn] = React.useState(defaultValue);
  const text = value ?? own;
  const key = suggestions.join("\n");
  const items = React.useMemo(
    () => matchSuggestions(text, suggestions, limit, onFocusOpen),
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [text, key, limit, onFocusOpen],
  );
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  const direction = directionOf(type, inputMode, autoComplete, alwaysLeft);
  const size = group?.size ?? look.size ?? "default";
  const search = type === "search" && icon !== false;
  const shown = icon === false ? null : (icon ?? (search ? <Icon icon={SearchIcon} /> : null));
  const [focused, setFocused] = React.useState(false);
  const [atEnd, setAtEnd] = React.useState(true);
  const word = predict
    ? items.find(
        (item) => item.length > text.length && item.toLowerCase().startsWith(text.toLowerCase()),
      )
    : undefined;
  const rest = word !== undefined && text !== "" ? word.slice(text.length) : "";
  const ghost = rest !== "" && focused && atEnd;
  const track = (input: HTMLInputElement) =>
    setAtEnd(
      input.selectionStart === input.value.length && input.selectionEnd === input.value.length,
    );
  const accept = () => {
    if (word === undefined) return;
    setOwn(word);
    onValueChange?.(word);
  };
  const variant = group?.variant ?? look.variant ?? "soft";
  const edge = variant === "bare" && !look.focusRing ? "0px" : "var(--ok-input-px)";
  const lead =
    shown !== null ? "calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))" : edge;
  const box = group ? groupedFieldClass(size) : fieldClass({ ...look, size, variant });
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
        box,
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
    <div
      aria-hidden="true"
      style={{ paddingInlineStart: lead }}
      className={cn(
        "ok-text pointer-events-none absolute inset-0 flex items-center overflow-hidden",
        controlSize(INPUT_STEP[size]).text,
        INPUT_ZOOM[size],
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
          data-slot={group ? "input-wrap" : undefined}
          style={{ "--ok-input-ps": lead } as React.CSSProperties}
          className={cn(
            "relative inline-flex max-w-full",
            INPUT_TOKENS[size],
            look.fullWidth && !group && "w-full",
            group && "h-full min-w-0 flex-1",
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
              <AutocompleteItem
                key={item}
                value={item}
                dir="auto"
                className={suggestItem({ ...look, size, variant })}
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

export { matchSuggestions };
