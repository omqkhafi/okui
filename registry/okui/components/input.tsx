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

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@ui-sdk/react/autocomplete";
import {
  Input as InputPrimitive,
  InputClear as InputClearPrimitive,
  InputGroup as InputGroupPrimitive,
} from "@ui-sdk/react/input";
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { BARE_CONTROL, CONTROL_SURFACE, GROUP_SURFACE } from "@/lib/okui/control";
import { normalizeDigitsRef } from "@/lib/okui/digits";
import { useFeedback } from "@/lib/okui/feedback";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type Variant = "outline" | "soft" | "bare";

// `outline` is the edge and the light fill every field has. `soft` has no edge, only a fill, and
// the edge comes back when the field is invalid. `bare` is the text field alone, with no edge,
// fill, radius or inline padding, for a container that draws its own. Neither shows a focus box
// unless `focusRing` is set: the fill or the container carries the focus, and `focusRing` brings the
// soft focus halo back. It is off by default for all three. An outline field without it still takes
// the ring color on its edge when focused.
const VARIANT: Record<Variant, string> = {
  outline: "",
  soft: "border-transparent bg-muted hover:border-transparent hover:bg-muted/70 data-filled:bg-muted",
  bare: "rounded-none border-0 bg-transparent px-0 shadow-none hover:bg-transparent data-filled:bg-transparent [&:is([aria-invalid=true],[data-invalid])]:text-destructive",
};

// No halo. An outline field still takes the ring color on its edge when focused, which is its
// focus mark; soft and bare keep no edge, and an invalid soft field keeps its red one.
const QUIET_FOCUS: Record<Variant, string> = {
  outline: "focus-visible:outline-none!",
  soft: "focus-visible:outline-none! [&:not([aria-invalid=true],[data-invalid])]:focus-visible:border-transparent!",
  bare: "focus-visible:outline-none!",
};

// What `focusRing` puts back on a bare field: a rounded box with its inline padding, so the text
// does not touch the halo.
const BARE_RING = "rounded-(--ok-radius-control) px-2.5";

// The heights are the control tokens, so an Input, a Button and a group sit level at every size.
const HEIGHT: Record<Size, string> = {
  xs: "h-(--ok-control-xs) rounded-(--ok-radius-control-xs) px-2 md:text-xs",
  sm: "h-(--ok-control-sm) rounded-(--ok-radius-control-sm)",
  default: "h-(--ok-control-md)",
  lg: "h-(--ok-control-lg) rounded-(--ok-radius-control-lg)",
  xl: "h-(--ok-control-xl) rounded-(--ok-radius-control-xl) px-3 md:text-base",
  "2xl": "h-(--ok-control-2xl) rounded-(--ok-radius-control-2xl) px-3.5 text-lg md:text-lg",
};

// Text that is language follows what is typed. An address, a number or a code is not language:
// it reads left to right and sits at the page's start edge (see data-ok-ltr in foundation.css).
// Dates and times stay native, and so does anything else the browser draws itself.
const IDENTITY_TYPES = new Set(["email", "url", "tel", "number", "password"]);
const FREE_TYPES = new Set(["text", "search"]);
const IDENTITY_MODES = new Set(["numeric", "decimal", "tel", "email", "url"]);

function directionOf(
  type: string,
  inputMode: string | undefined,
  autoComplete: string | undefined,
): "auto" | "ltr" | undefined {
  if (IDENTITY_TYPES.has(type)) return "ltr";
  if (!FREE_TYPES.has(type)) return undefined;
  if ((inputMode && IDENTITY_MODES.has(inputMode)) || autoComplete?.includes("one-time-code")) {
    return "ltr";
  }
  return "auto";
}

type InputProps = Omit<React.ComponentProps<typeof InputPrimitive>, "className" | "size"> & {
  className?: string;
  /** Height from the control tokens: 28, 32 or 36 px. */
  size?: Size;
  /** How the field looks: `outline` (default), `soft` with no edge, or `bare` with no box at all. */
  variant?: Variant;
  /** Shows the soft focus halo. Off by default for every variant. */
  focusRing?: boolean;
  /** Fills the width of its container. Left out, it has its natural width, as a native input does. */
  fullWidth?: boolean;
  /** Turns typed Eastern Arabic digits into Western ones. On by default for `type="tel"`. */
  normalizeDigits?: boolean;
};

// The input itself, without the edge, shared by Input and the control of a group.
function InputControl({
  type = "text",
  dir,
  inputMode,
  autoComplete,
  normalizeDigits = type === "tel",
  ref,
  className,
  ...props
}: Omit<InputProps, "size" | "variant" | "focusRing" | "fullWidth">) {
  const composed = useComposedRefs(
    ref,
    warnWhenUnnamed,
    normalizeDigits ? normalizeDigitsRef : null,
  );
  const direction = dir ?? directionOf(type, inputMode, autoComplete);
  return (
    <InputPrimitive
      ref={composed}
      type={type}
      dir={direction}
      data-ok-ltr={direction === "ltr" ? "" : undefined}
      inputMode={inputMode}
      autoComplete={autoComplete}
      // Safari paints a search field with its own border and fill and ignores ours, unless the
      // native appearance is taken off.
      className={cn(type === "search" && "appearance-none", className)}
      {...props}
    />
  );
}

// The native editor of an input centers text by the font's own ascent and descent, which sat the
// words about a pixel below those of a button of the same height. 2 px at the bottom brings them
// level (measured in Estedad, in Chromium and Firefox, in Latin and in Arabic).
const TEXT = "pb-0.5 text-base placeholder:text-muted-foreground md:text-sm";
const FILE = "file:me-2 file:border-0 file:bg-transparent file:text-sm file:font-medium";

function Input({
  className,
  size = "default",
  variant = "outline",
  focusRing = false,
  fullWidth = false,
  ...props
}: InputProps) {
  return (
    <InputControl
      data-variant={variant}
      className={cn(
        CONTROL_SURFACE,
        "ok-focus-field min-w-0 px-2.5",
        fullWidth ? "w-full" : "w-80",
        TEXT,
        FILE,
        HEIGHT[size],
        VARIANT[variant],
        !focusRing && QUIET_FOCUS[variant],
        variant === "bare" && focusRing && BARE_RING,
        className,
      )}
      {...props}
    />
  );
}

const inputGroupVariants = cva(
  [
    GROUP_SURFACE,
    "group/input-group relative flex w-full min-w-0 flex-wrap items-center",
    // A block addon or a textarea makes the group as tall as its content.
    "has-[>[data-align^=block]]:h-auto has-[>[data-slot=textarea]]:h-auto",
    // The control gives up its own start padding to an addon that sits before it.
    "has-[>[data-align=inline-start]]:[&>[data-slot=input]]:ps-1.5",
    "has-[>[data-align=inline-end]]:[&>[data-slot=input]]:pe-1.5",
    // A textarea in the group is styled by its slot, as a button is in a button group.
    "[&>[data-slot=textarea]]:min-w-0 [&>[data-slot=textarea]]:flex-1 [&>[data-slot=textarea]]:rounded-none [&>[data-slot=textarea]]:border-0 [&>[data-slot=textarea]]:bg-transparent [&>[data-slot=textarea]]:shadow-none [&>[data-slot=textarea]]:outline-none [&>[data-slot=textarea]]:focus-visible:outline-none",
  ],
  {
    variants: {
      /** Fills the width of its container. Left out, the group is as wide as its content. */
      fullWidth: { true: "", false: "inline-flex w-80" },
      size: {
        xs: HEIGHT.xs,
        sm: HEIGHT.sm,
        default: HEIGHT.default,
        lg: HEIGHT.lg,
        xl: HEIGHT.xl,
        "2xl": HEIGHT["2xl"],
      },
    },
    defaultVariants: { size: "default", fullWidth: false },
  },
);

function InputGroup({
  className,
  size = "default",
  fullWidth = false,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupPrimitive>, "className"> &
  VariantProps<typeof inputGroupVariants> & { className?: string }) {
  return (
    <InputGroupPrimitive
      data-size={size}
      className={cn(inputGroupVariants({ size, fullWidth }), className)}
      {...props}
    />
  );
}

// The control of a group. The group draws the edge, the fill and the ring.
function InputGroupInput({
  className,
  ...props
}: Omit<InputProps, "size" | "variant" | "focusRing">) {
  return (
    <InputControl
      className={cn(
        BARE_CONTROL,
        "h-full px-2.5",
        TEXT,
        // The group carries the size, and the text inside follows it.
        "group-data-[size=xs]/input-group:md:text-xs group-data-[size=xl]/input-group:md:text-base group-data-[size=2xl]/input-group:text-lg group-data-[size=2xl]/input-group:md:text-lg",
        className,
      )}
      {...props}
    />
  );
}

// Where an addon sits is its `order`, not its place in the markup. Write it after the control so
// Tab reaches the control first in both directions, and the addon still draws where `align` says.
const inputGroupAddonVariants = cva(
  "ok-text flex shrink-0 cursor-text items-center justify-center gap-2 text-sm font-medium text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start": "order-[-1] ps-2.5",
        "inline-end": "order-1 pe-2.5",
        "block-start": "order-[-2] w-full basis-full justify-start px-2.5 pt-2",
        "block-end": "order-2 w-full basis-full justify-start px-2.5 pb-2",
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
          "ok-text flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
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
        "pointer-coarse:after:absolute pointer-coarse:after:inset-0 pointer-coarse:after:m-auto pointer-coarse:after:size-full pointer-coarse:after:min-h-(--ok-control-xs) pointer-coarse:after:min-w-(--ok-control-xs) pointer-coarse:after:content-['']",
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
      {children ?? <Icon icon={Cancel01Icon} className="size-3.5" />}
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

type InputEmailProps = Omit<
  React.ComponentProps<typeof AutocompleteInput>,
  "className" | "type" | "size" | "name" | "disabled" | "required" | "onChange"
> & {
  className?: string;
  /** Height from the control tokens: 24 to 48 px. */
  size?: Size;
  /** Fills the width of its container. Left out, it has its natural width, as a native input does. */
  fullWidth?: boolean;
  /** The providers to suggest after the @. Left out, the common ones; empty turns suggestions off. */
  domains?: readonly string[];
  value?: string;
  defaultValue?: string;
  /** Called with the new text, typed or picked. */
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
};

// An email field that finishes the address: type a name and the providers are offered below it, type
// part of a provider after the @ and the list narrows. The text stays free: anything typed is a
// value, so an address on another domain is just typed out. It is a UI SDK Autocomplete, so the
// keys, the focus and the announcements are the list's own. Its code is only loaded by whoever
// imports InputEmail.
function InputEmail({
  className,
  size = "default",
  fullWidth = false,
  domains = EMAIL_DOMAINS,
  value,
  defaultValue = "",
  onValueChange,
  name,
  disabled,
  readOnly,
  required,
  ref,
  ...props
}: InputEmailProps) {
  const messages = useMessages();
  const [own, setOwn] = React.useState(defaultValue);
  const text = value ?? own;
  const items = React.useMemo(() => emailSuggestions(text, domains), [text, domains]);
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  return (
    <Autocomplete
      value={text}
      onValueChange={(next) => {
        setOwn(next);
        onValueChange?.(next);
      }}
      items={items}
      filter={false}
      name={name}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      <AutocompleteInput
        ref={composed}
        type="email"
        dir="ltr"
        data-ok-ltr=""
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        className={cn(
          CONTROL_SURFACE,
          "ok-focus-field min-w-0 px-2.5",
          fullWidth ? "w-full" : "w-80",
          TEXT,
          HEIGHT[size],
          className,
        )}
        {...props}
      />
      <AutocompleteContent
        sideOffset={4}
        className="ok-popup ok-text m-0 max-h-(--available-height) w-(--anchor-width) overflow-y-auto rounded-(--ok-radius-surface) border border-(--ok-edge) bg-popover p-1 text-popover-foreground shadow-md [--ok-edge:var(--border-strong,var(--border))]"
      >
        <AutocompleteList aria-label={messages.emailSuggestions}>
          {items.map((item) => (
            <AutocompleteItem
              key={item}
              value={item}
              dir="ltr"
              data-ok-ltr=""
              className="flex cursor-default items-center rounded-(--ok-radius-control-sm) px-2.5 py-1.5 text-sm select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
            >
              {item}
            </AutocompleteItem>
          ))}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  );
}

export {
  EMAIL_DOMAINS,
  Input,
  InputEmail,
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  inputGroupAddonVariants,
  inputGroupVariants,
};
export type { InputEmailProps, InputProps };
