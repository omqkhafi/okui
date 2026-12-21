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

import { Input as InputPrimitive } from "@ui-sdk/react/input";
import { createTokenInputController, toLabel } from "@ui-sdk/react/token-input";
import { createTriggerMenuController } from "@ui-sdk/react/trigger-menu";
import * as React from "react";

import type {
  FieldTrigger,
  FieldTriggerLoader,
  FieldTriggerOption,
  FieldTriggerProps,
  TriggerMenuData,
} from "@/components/okui/field-triggers";
import {
  AdornedFieldShell,
  fieldClass,
  InputClear,
  InputControl,
} from "@/components/okui/input-control";
import { useInputGroup } from "@/components/okui/input-context";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  inputGroupAddonVariants,
  inputGroupVariants,
  GROUP_VARIANT,
} from "@/components/okui/input-group";
import {
  ExpandingInput,
  type ExpandFrom,
  type ExpandingInputProps,
  type ExpandingProps,
} from "@/components/okui/input-expand";
import { SuggestField } from "@/components/okui/input-suggest";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import {
  groupedFieldClass,
  hasAffix,
  matchSuggestions,
  type FieldLookProps,
  type InputAdornmentProps,
  type NativeTextFieldProps,
} from "@/lib/okui/input-core";
import {
  fromMentionValue,
  parseMentions,
  serializeMentions,
  toMentionValue,
  type Mention,
  type MentionValue,
} from "@/lib/okui/mentions";
import type { Numerals } from "@/lib/okui/digits";
import type { Characters, Script, TextRules } from "@/lib/okui/text-rules";
import { cn } from "@/lib/utils";

// The list and the token editor load when a field first has `triggers`, so a plain Input carries
// none of that.
const TriggeredInput = React.lazy(() =>
  import("@/components/okui/field-triggers").then((module) => ({
    default: module.TriggeredInput,
  })),
);

type InputTriggerProps = Omit<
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

/** Props of the focused Input primitive. Specialized email, search, URL and password fields are their own APIs. */
export type InputProps = NativeTextFieldProps &
  Pick<React.ComponentProps<typeof InputPrimitive>, "controller" | "debug"> &
  InputAdornmentProps &
  Omit<TextRules, "numerals"> &
  InputTriggerProps & {
    /** Native HTML input type. Specialized OKUI behaviors belong on EmailInput, SearchInput, UrlInput, or PasswordField. */
    type?: React.HTMLInputTypeAttribute;
    suggestions?: readonly string[];
    suggestionsOnFocus?: boolean;
    maxSuggestions?: number;
    predict?: boolean;
    /** Writes every digit typed or pasted in one numeral system. `false` turns a tel default off. */
    numerals?: Numerals | false;
  };

export type { Characters, Numerals, Script };

const LEGACY_INPUT_PROPS = [
  "domains",
  "addDomains",
  "excludeDomains",
  "onSearch",
  "debounce",
  "protocol",
  "protocols",
  "openProtocols",
  "normalize",
  "openable",
] as const;

type LegacyInputProp = (typeof LEGACY_INPUT_PROPS)[number];

const LEGACY_GROUP: Record<LegacyInputProp, "email" | "search" | "url"> = {
  domains: "email",
  addDomains: "email",
  excludeDomains: "email",
  onSearch: "search",
  debounce: "search",
  protocol: "url",
  protocols: "url",
  openProtocols: "url",
  normalize: "url",
  openable: "url",
};

const LEGACY_TARGET = {
  email: "EmailInput",
  search: "SearchInput",
  url: "UrlInput",
} as const;

const warnedLegacy = new Set<string>();
let warnedEmailSuffix = false;

/** Clears the one-time Input migration warnings. Used by tests so they can observe them. */
export function resetLegacyInputWarnings() {
  warnedLegacy.clear();
  warnedEmailSuffix = false;
}

const LEGACY_EMAIL_SUFFIX =
  /^\s*(?:@[^\s@]+|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})\s*$/i;

function stripLegacy(raw: Record<string, unknown>) {
  if (process.env.NODE_ENV !== "production") {
    for (const key of LEGACY_INPUT_PROPS) {
      if (key in raw && raw[key] !== undefined) {
        const group = LEGACY_GROUP[key];
        if (!warnedLegacy.has(group)) {
          warnedLegacy.add(group);
          console.warn(
            `Input no longer takes \`${key}\`. Use ${LEGACY_TARGET[group]} for that behavior.`,
          );
        }
      }
    }
    const suffix = raw.suffix;
    if (
      raw.type === "email" &&
      typeof suffix === "string" &&
      LEGACY_EMAIL_SUFFIX.test(suffix) &&
      !warnedEmailSuffix
    ) {
      warnedEmailSuffix = true;
      console.warn(
        'Input suffix is visual only. Use EmailInput suffix="@company.sa" for a fixed domain ending.',
      );
    }
  }
  const next = { ...raw };
  for (const key of LEGACY_INPUT_PROPS) delete next[key];
  return next;
}

/**
 * A one-line native text field. Email, search, URL and password each have a dedicated field.
 */
function Input(raw: InputProps) {
  const props = stripLegacy(raw as InputProps & Record<string, unknown>) as InputProps;
  const {
    className,
    size = "default",
    variant: ownVariant,
    focusRing: ownRing,
    focusLine = false,
    clearable = false,
    fullWidth = false,
    suffix,
    prefix,
    affixConflict,
    icon,
    loading,
    shortcut,
    suggestions,
    suggestionsOnFocus = false,
    maxSuggestions = 8,
    predict = false,
    triggers,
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
    ...rest
  } = props;
  const group = useInputGroup();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const lookSize = group?.size ?? size;
  const lookVariant = group?.variant ?? variant;

  if (
    suggestions &&
    suggestions.length > 0 &&
    (rest.type === undefined || rest.type === "text" || rest.type === "search")
  ) {
    const { characters, symbols, script, numerals, ...field } = rest;
    void [characters, symbols, script, numerals];
    void [loading, shortcut, clearable, prefix, suffix, affixConflict];
    return (
      <SuggestField
        {...(field as Omit<
          React.ComponentProps<typeof SuggestField>,
          "suggestions" | "onFocusOpen" | "limit" | "predict" | "look" | "icon"
        >)}
        suggestions={suggestions}
        onFocusOpen={suggestionsOnFocus}
        limit={maxSuggestions}
        predict={predict}
        icon={icon}
        look={{ size: lookSize, variant: lookVariant, focusRing, focusLine, fullWidth }}
        data-variant={lookVariant}
        className={className}
      />
    );
  }

  if (triggers && triggers.length > 0) {
    return (
      <React.Suspense
        fallback={
          <InputPrimitive
            data-variant={lookVariant}
            className={className}
            aria-label={rest["aria-label"]}
            placeholder={rest.placeholder}
          />
        }
      >
        <TriggeredInput
          {...rest}
          triggers={triggers}
          onTriggerSelect={onTriggerSelect}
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
          size={lookSize}
          variant={lookVariant}
          focusRing={focusRing}
          focusLine={focusLine}
          fullWidth={fullWidth}
          className={className}
        />
      </React.Suspense>
    );
  }

  const adorned =
    clearable ||
    (icon !== undefined && icon !== false) ||
    loading !== undefined ||
    shortcut ||
    hasAffix(prefix) ||
    hasAffix(suffix);

  const box = group
    ? groupedFieldClass(lookSize)
    : fieldClass({ size: lookSize, variant: lookVariant, focusRing, focusLine, fullWidth });

  if (!adorned) {
    return (
      <InputControl
        data-variant={lookVariant}
        className={cn(box, className)}
        controller={controller}
        {...rest}
      />
    );
  }

  return (
    <AdornedFieldShell
      size={lookSize}
      variant={lookVariant}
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
      className={className}
      type={rest.type}
      aria-label={typeof rest["aria-label"] === "string" ? rest["aria-label"] : undefined}
    >
      <InputControl controller={controller} {...rest} />
    </AdornedFieldShell>
  );
}

export {
  ExpandingInput,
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
  FieldLookProps,
  ExpandingInputProps,
  ExpandingProps,
  ExpandFrom,
  Mention,
  MentionValue,
  TriggerMenuData,
};
