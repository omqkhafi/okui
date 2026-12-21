// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { AdornedFieldShell, fieldClass, InputControl } from "@/components/okui/input-control";
import { useInputGroup } from "@/components/okui/input-context";
import { useExpandingHandle, type ExpandingKind } from "@/components/okui/input-expand";
import {
  SearchItems,
  type SearchInputFilter,
  type SearchInputItem,
  type SearchInputStatus,
} from "@/components/okui/search-items";
import { SuggestField } from "@/components/okui/input-suggest";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { SearchIcon } from "@/lib/okui/icons/search";
import {
  groupedFieldClass,
  hasAffix,
  type InputAdornmentProps,
  type NativeTextFieldProps,
} from "@/lib/okui/input-core";
import type { Numerals } from "@/lib/okui/digits";
import type { TextRules } from "@/lib/okui/text-rules";
import { cn } from "@/lib/utils";

/** Props of a dedicated search field. */
export type SearchInputProps = NativeTextFieldProps &
  Pick<
    InputAdornmentProps,
    "clearable" | "icon" | "loading" | "shortcut" | "suffix" | "affixConflict"
  > &
  Omit<TextRules, "numerals"> & {
    numerals?: Numerals | false;
    /** Called with the trimmed text on Enter, on a press of the icon, and after typing pauses. */
    onSearch?: (query: string) => void;
    /** Milliseconds of quiet after typing before `onSearch` is called. */
    debounce?: number;
    suggestions?: readonly string[];
    suggestionsOnFocus?: boolean;
    maxSuggestions?: number;
    predict?: boolean;
    /** Results the text is searched in, by title and keywords. */
    items?: readonly SearchInputItem[];
    /** Shown while the text is empty, such as recent searches. */
    recent?: readonly SearchInputItem[];
    recentLabel?: string;
    filter?: SearchInputFilter;
    maxResults?: number;
    emptyHint?: React.ReactNode;
    /** Called with the result that was chosen. Native `onSelect` stays the text-selection event. */
    onResultSelect?: (item: SearchInputItem) => void;
    status?: SearchInputStatus;
    autoHighlight?: boolean;
  };

export type { SearchInputFilter, SearchInputItem, SearchInputStatus };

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

/**
 * A search field: a magnifier, Enter to search, and optional debounce, clear and suggestions.
 */
export function SearchInput(all: SearchInputProps) {
  const {
    className,
    size = "default",
    variant: ownVariant,
    focusRing: ownRing,
    focusLine = false,
    fullWidth = false,
    clearable = false,
    icon,
    loading,
    shortcut,
    suffix,
    affixConflict,
    onSearch,
    debounce,
    suggestions,
    suggestionsOnFocus = false,
    maxSuggestions = 8,
    predict = false,
    items,
    recent,
    recentLabel,
    filter,
    maxResults,
    emptyHint,
    onResultSelect,
    status,
    autoHighlight,
    onValueChange,
    onKeyDown,
    ...props
  } = all;
  const expandingHandle = useExpandingHandle();
  const group = useInputGroup();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const lookSize = group?.size ?? size;
  const lookVariant = group?.variant ?? variant;
  const field = React.useRef<HTMLInputElement>(null);
  const search = useSearch(onSearch, debounce, field);
  const shownIcon = icon === false ? false : (icon ?? <Icon icon={SearchIcon} />);

  if (items && items.length > 0) {
    return (
      <SearchItems
        items={items}
        recent={recent}
        recentLabel={recentLabel}
        filter={filter}
        maxResults={maxResults}
        emptyHint={emptyHint}
        onResultSelect={(item) => {
          onResultSelect?.(item);
          expandingHandle?.collapse("select");
        }}
        onSearch={onSearch}
        debounce={debounce}
        loading={loading}
        status={status}
        autoHighlight={autoHighlight}
        clearable={clearable}
        icon={shownIcon}
        size={lookSize}
        variant={lookVariant}
        focusRing={focusRing}
        focusLine={focusLine}
        fullWidth={fullWidth}
        disabled={props.disabled}
        name={props.name}
        shortcut={shortcut}
        className={className}
        value={typeof props.value === "string" ? props.value : undefined}
        defaultValue={typeof props.defaultValue === "string" ? props.defaultValue : undefined}
        onValueChange={onValueChange}
        aria-label={typeof props["aria-label"] === "string" ? props["aria-label"] : undefined}
        placeholder={props.placeholder}
        id={props.id}
      />
    );
  }

  if (suggestions && suggestions.length > 0) {
    const { characters, symbols, script, numerals, ...rest } = props;
    void [characters, symbols, script, numerals];
    return (
      <SuggestField
        {...rest}
        ref={field}
        type="search"
        suggestions={suggestions}
        onFocusOpen={suggestionsOnFocus}
        limit={maxSuggestions}
        predict={predict}
        icon={shownIcon}
        look={{ size: lookSize, variant: lookVariant, focusRing, focusLine, fullWidth }}
        data-variant={lookVariant}
        className={className}
        onValueChange={(value) => {
          onValueChange?.(value);
          search.changed(value);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            onSearch &&
            event.key === "Enter" &&
            !event.nativeEvent.isComposing &&
            !event.defaultPrevented
          ) {
            search.run();
          }
        }}
      />
    );
  }

  const adorned =
    shownIcon !== false ||
    clearable ||
    loading !== undefined ||
    shortcut ||
    hasAffix(suffix) ||
    Boolean(onSearch);

  const box = group
    ? groupedFieldClass(lookSize)
    : fieldClass({ size: lookSize, variant: lookVariant, focusRing, focusLine, fullWidth });

  const control = (
    <InputControl
      ref={field}
      type="search"
      data-variant={lookVariant}
      className={cn(!adorned && box, className)}
      onValueChange={(value) => {
        onValueChange?.(value);
        search.changed(value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          onSearch &&
          event.key === "Enter" &&
          !event.nativeEvent.isComposing &&
          !event.defaultPrevented
        ) {
          search.run();
        }
      }}
      {...props}
    />
  );

  if (!adorned) return control;

  return (
    <AdornedFieldShell
      size={lookSize}
      variant={lookVariant}
      focusRing={focusRing}
      focusLine={focusLine}
      clearable={clearable}
      fullWidth={fullWidth}
      icon={shownIcon}
      loading={loading}
      shortcut={shortcut}
      suffix={suffix}
      affixConflict={affixConflict}
      className={className}
      type="search"
      onIconPress={onSearch ? () => search.run() : undefined}
      fieldRef={field}
      aria-label={typeof props["aria-label"] === "string" ? props["aria-label"] : undefined}
    >
      {control}
    </AdornedFieldShell>
  );
}

SearchInput.expandKind = "search" satisfies ExpandingKind;
