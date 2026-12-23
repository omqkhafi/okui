// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui textarea component.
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

import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea";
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
import type { ExpandingKind } from "@/components/okui/input-expand";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { controlSize, FIELD_BOX, fieldFocus, type ControlSize } from "@/lib/okui/control";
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

// The list and the token editor load when a field first has `triggers`, so a plain Textarea
// carries none of that.
const TriggeredTextarea = React.lazy(() =>
  import("@/components/okui/field-triggers").then((module) => ({
    default: module.TriggeredTextarea,
  })),
);

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

// A Textarea is flat, in the two looks of every text field (lib/okui/control.ts): `soft` is a fill
// with no edge, `bare` is the text alone, for a container that draws its own box. Both show the focus
// mark of `FIELD_FOCUS`, and `focusRing` only adds the soft halo around it.
//
// The text and the side padding of a size are the control bundle's, so a Textarea and an Input of the
// same size set their words alike. A textarea has a minimum height, not a fixed one: each size scales
// the minimum from `--ok-textarea-min`, and the top and bottom padding is what lines the first line
// up with the one of an Input (the height of the size less one line, halved). The maximum stays
// `--ok-textarea-max`. Where the text is below 16px it is 16px on a narrow screen, so a phone does not
// zoom in when the field is focused.
const STEP: Record<Size, ControlSize> = {
  xs: "xs",
  sm: "sm",
  default: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};

const SIZE: Record<Size, string> = {
  xs: "min-h-[calc(var(--ok-textarea-min)*0.75)] py-1 max-md:text-base",
  sm: "min-h-[calc(var(--ok-textarea-min)*0.875)] py-1 max-md:text-base",
  default: "min-h-(--ok-textarea-min) py-1.5 max-md:text-base",
  lg: "min-h-[calc(var(--ok-textarea-min)*1.25)] py-2 max-md:text-base",
  xl: "min-h-[calc(var(--ok-textarea-min)*1.5)] py-2",
  "2xl": "min-h-[calc(var(--ok-textarea-min)*1.75)] py-2.5",
};

export type TextareaProps = Omit<
  React.ComponentProps<typeof TextareaPrimitive>,
  "className" | "controller" | "onSubmit"
> &
  Omit<
    FieldTriggerProps,
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "onSubmit"
    | "variant"
    | "focusRing"
    | "focusLine"
    | "size"
    | "fullWidth"
  > & {
    className?: string;
    /** Fills the width of its container. Left out, it is `20rem` wide. */
    fullWidth?: boolean;
    /** The height: the minimum grows with the size, from `xs` to `2xl`. Default `"default"`. */
    size?: Size;
    /** The look: `soft` (default), a fill with no edge, or `bare`, no box at all. */
    variant?: FieldVariant;
    /** Shows the soft focus halo. Off by default for every variant, as on an `Input`. */
    focusRing?: boolean;
    /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
     * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
    focusLine?: boolean;
    /** Keeps the text reading left to right and at the left, whatever the language of the page or of
     * what is typed. For code, JSON or a list of links. Off by default: the direction follows what is
     * typed. An explicit `dir` wins. */
    alwaysLeft?: boolean;
    /** Called by the shortcut with the text. Token triggers receive the mentions instead. */
    onSubmit?:
      | NonNullable<React.ComponentProps<typeof TextareaPrimitive>["onSubmit"]>
      | ((value: MentionValue) => void);
  };

// Grows with its text from a minimum to a maximum, both from tokens, then scrolls. Free text, so
// its direction follows what is typed. There is no counter: a counter is a line of text in the
// group around it.
function Textarea(all: TextareaProps) {
  const {
    className,
    autoResize = true,
    fullWidth = false,
    size = "default",
    variant: ownVariant,
    focusRing: ownRing,
    focusLine = false,
    alwaysLeft = false,
    dir = alwaysLeft ? "ltr" : "auto",
    ref,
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
    onFocus,
    ...props
  } = all;
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  // React writes `defaultValue = ""` on every re-render of an uncontrolled textarea. Until something
  // else has set the value, that empties the text Firefox is still composing (an input method).
  // Writing the value once from script makes it the field's own, and costs nothing: it is unchanged.
  const keepText = (event: React.FocusEvent<HTMLTextAreaElement>) => {
    const field = event.currentTarget;
    const current = field.value;
    field.value = current;
    onFocus?.(event);
  };
  const { px, text } = controlSize(STEP[size]);
  if (triggers && triggers.length > 0) {
    return (
      <React.Suspense
        fallback={
          <TextareaPrimitive
            dir={dir}
            ref={composed}
            onFocus={keepText}
            data-variant={variant}
            autoResize={autoResize}
            className={cn(
              FIELD_BOX[variant],
              "block min-w-0 overflow-y-auto placeholder:text-muted-foreground",
              fullWidth ? "w-full" : "w-80",
              text,
              SIZE[size],
              variant === "soft" && px,
              fieldFocus("self", variant, { focusRing, focusLine }),
              className,
            )}
            aria-label={props["aria-label"]}
            placeholder={props.placeholder}
          />
        }
      >
        <TriggeredTextarea
          {...props}
          onFocus={onFocus}
          ref={composed}
          dir={dir}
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
          fullWidth={fullWidth}
          size={size}
          variant={variant}
          focusRing={focusRing}
          focusLine={focusLine}
          alwaysLeft={alwaysLeft}
          className={className}
        />
      </React.Suspense>
    );
  }
  return (
    <TextareaPrimitive
      ref={composed}
      onFocus={keepText}
      dir={dir}
      data-variant={variant}
      autoResize={autoResize}
      className={cn(
        FIELD_BOX[variant],
        "block min-w-0 overflow-y-auto placeholder:text-muted-foreground",
        fullWidth ? "w-full" : "w-80",
        text,
        SIZE[size],
        // `bare` has no box and no side padding; with the halo, `FIELD_FOCUS` gives it a box to draw on.
        variant === "soft" && px,
        fieldFocus("self", variant, { focusRing, focusLine }),
        autoResize ? "max-h-(--ok-textarea-max) resize-none" : "resize-y",
        // Empty, a field that follows what is typed has nothing to follow, and the browser reads
        // that as left to right. It follows the page until there is text.
        dir === "auto" && "not-data-filled:[direction:inherit]",
        className,
      )}
      onSubmit={onSubmit as React.ComponentProps<typeof TextareaPrimitive>["onSubmit"] | undefined}
      {...props}
    />
  );
}

Textarea.expandKind = "textarea" satisfies ExpandingKind;

export {
  Textarea,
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
  Mention,
  MentionValue,
  TriggerMenuData,
};
