// SPDX-License-Identifier: Apache-2.0
"use client";

import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import {
  Input as InputPrimitive,
  InputClear as InputClearPrimitive,
  InputGroup as InputGroupPrimitive,
} from "@ui-sdk/react/input";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useInputGroup } from "@/components/okui/input-context";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { useFeedback } from "@/lib/okui/feedback";
import { CloseIcon } from "@/lib/okui/icons/close";
import { controlSize } from "@/lib/okui/control";
import {
  directionOf,
  fieldClass,
  groupedFieldClass,
  GUESS_START,
  GUESS_SUFFIX,
  HAS_MODIFIER,
  hasAffix,
  INPUT_STEP,
  INPUT_TOKENS,
  KBD_WIDE_ROOM,
  NO_NATIVE_CLEAR,
  sum,
  type FieldLook,
  type FieldLookProps,
  type InputAdornmentProps,
  type NativeTextFieldProps,
} from "@/lib/okui/input-core";
import { useTextRules, type TextRules } from "@/lib/okui/text-rules";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

export { fieldClass, groupedFieldClass };

// The types a rule can hold. An email, a number, a date or a time is not free text.
const RULED_TYPES = new Set(["text", "search", "tel", "url", "password"]);

/** Props of the inner control: native field props plus text rules and a native `type`. */
export type InputControlProps = Omit<
  NativeTextFieldProps,
  "size" | "variant" | "focusRing" | "focusLine" | "fullWidth"
> &
  Omit<TextRules, "numerals"> & {
    type?: React.HTMLInputTypeAttribute;
    numerals?: TextRules["numerals"] | false;
    controller?: React.ComponentProps<typeof InputPrimitive>["controller"];
    debug?: React.ComponentProps<typeof InputPrimitive>["debug"];
  };

/**
 * The input itself, without the edge, shared by Input and the control of a group.
 */
export function InputControl({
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
}: InputControlProps) {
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

/** The width of an element, kept up to date as its content changes. Zero until it is measured. */
export function useWidth(ref: React.RefObject<HTMLElement | null>, active: boolean): number {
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

/** What the shell passes to the control it wraps: padding for the adornments and the look. */
export type AdornedFieldLayout = {
  className: string;
  "data-variant": FieldLookProps["variant"];
  "aria-busy"?: boolean;
  "aria-keyshortcuts"?: string;
};

/** Extra slots and behavior of an adorned field. */
export type AdornedFieldShellProps = FieldLook &
  InputAdornmentProps & {
    className?: string;
    /** The type of the inner control, used for the default search look of the wrap. */
    type?: string;
    /** Called when the start icon is pressed, so a search field can make it a button. */
    onIconPress?: () => void;
    /** Extra content at the end, after the suffix and before the clear button. */
    end?: React.ReactNode;
    /** Room kept at the end for an extra control, as a CSS length. */
    extraEnd?: string;
    /** The input (and anything that sits over it). The shell injects padding classes. */
    children: React.ReactElement<AdornedFieldLayout & Record<string, unknown>>;
    /** Shared ref to the inner input, so a shortcut can focus it. */
    fieldRef?: React.RefObject<HTMLInputElement | null>;
    "aria-label"?: string;
  };

/**
 * A field with something beside its text: a clear button, an icon, a spinner, a key cap, a prefix or
 * a suffix. They sit inside the edges of the field, in a group the buttons belong to. A field with
 * `dir="auto"` takes the direction of what is typed, and its own start and end flip with it.
 */
export function AdornedFieldShell({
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
  className,
  type,
  onIconPress,
  end,
  extraEnd,
  children,
  fieldRef,
  "aria-label": ariaLabel,
}: AdornedFieldShellProps) {
  const group = useInputGroup();
  const messages = useMessages();
  const emit = useFeedback();
  const wrapper = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLInputElement>(null);
  const field = fieldRef ?? inner;
  const childRef = children.props.ref as React.Ref<HTMLInputElement> | undefined;
  const composedField = useComposedRefs(field, childRef);
  const startBox = React.useRef<HTMLDivElement>(null);
  const suffixBox = React.useRef<HTMLSpanElement>(null);
  const isSearch = type === "search";

  useShortcut(
    shortcut ?? null,
    () => {
      field.current?.focus();
      field.current?.select();
    },
    { description: typeof ariaLabel === "string" ? ariaLabel : undefined },
  );
  const hint = useShortcutHint(shortcut ?? "");

  const follow = React.useCallback(() => {
    const box = wrapper.current;
    const input = field.current;
    if (box && input) box.dir = getComputedStyle(input).direction;
  }, [field]);
  React.useLayoutEffect(follow);

  const hasPrefix = hasAffix(prefix);
  const hasSuffix = hasAffix(suffix);
  const replace = affixConflict === "replace";
  const lookSize = group?.size ?? size;
  const lookVariant = group?.variant ?? variant;

  const given = icon === false ? null : (icon ?? (isSearch ? null : null));
  const shown = replace && hasPrefix ? null : given;
  const bare = shown === null && loading !== undefined;
  const hasSlot = shown !== null || loading !== undefined;
  const holds = shown !== null || loading === true;
  const hasStart = hasSlot || hasPrefix;

  const [settled, setSettled] = React.useState(false);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const startWidth = useWidth(startBox, hasPrefix);
  const suffixWidth = useWidth(suffixBox, hasSuffix);

  const startButton = !loading && shown !== null && Boolean(onIconPress) && !hasPrefix;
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
    lead = (
      <Loader
        aria-hidden
        size="sm"
        className={cn(slot, "[--ok-loader-size:var(--ok-input-icon)]")}
      />
    );
  } else if (shown !== null && onIconPress) {
    lead = (
      <button
        type="button"
        tabIndex={-1}
        aria-label={messages.search}
        className={cn(
          startButton
            ? "inline-flex size-(--ok-input-clear) shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-(--ok-input-icon)"
            : slot,
          "ok-press ok-focus-ring ok-hover rounded-inner hover:text-foreground",
        )}
        onClick={(event) => {
          emit("press", { source: event.detail === 0 ? "keyboard" : "pointer" });
          onIconPress();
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

  const keyCap = shortcut !== undefined && !(replace && hasSuffix);
  const wide = keyCap && shortcut !== undefined && HAS_MODIFIER.test(shortcut);
  const affixText = cn(
    "ok-text pointer-events-none whitespace-nowrap text-muted-foreground [&_svg:not([class*='size-'])]:size-(--ok-input-icon)",
    controlSize(INPUT_STEP[lookSize]).text,
  );

  const edge = lookVariant === "bare" && !focusRing ? "0px" : "var(--ok-input-px)";
  const padStart = hasPrefix
    ? sum("var(--ok-input-px)", "var(--ok-input-start)", "var(--ok-input-affix-gap)")
    : startButton
      ? "calc(var(--ok-chip-room) + var(--ok-input-clear) + var(--ok-input-gap))"
      : holds
        ? "calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))"
        : edge;
  const hasEndControl = keyCap || clearable || Boolean(end);
  const endControl = keyCap || clearable;
  const endRoom = wide
    ? KBD_WIDE_ROOM
    : "calc(var(--ok-chip-room) + var(--ok-input-clear) + var(--ok-input-gap))";
  const padEnd = hasSuffix
    ? sum("var(--ok-input-suffix)", endControl ? endRoom : "var(--ok-input-px)", extraEnd)
    : sum(endControl ? endRoom : edge, extraEnd);
  const measured = {
    "--ok-input-start": startWidth > 0 ? `${startWidth}px` : GUESS_START,
    "--ok-input-suffix": suffixWidth > 0 ? `${suffixWidth + 6}px` : GUESS_SUFFIX,
    "--ok-input-ps": padStart,
    "--ok-input-pe": padEnd,
  } as React.CSSProperties;

  const boxClass = group
    ? groupedFieldClass(lookSize)
    : fieldClass({ size: lookSize, variant: lookVariant, focusRing, focusLine, fullWidth });

  const child = React.cloneElement(children, {
    className: cn(
      boxClass,
      "peer ps-(--ok-input-ps) pe-(--ok-input-pe)",
      settled
        ? "transition-[background-color,outline-color,padding-inline]"
        : "transition-[background-color,outline-color]",
      type === "number" &&
        hasSuffix &&
        "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
      children.props.className,
      className,
    ),
    "data-variant": lookVariant,
    "aria-busy": loading || children.props["aria-busy"],
    "aria-keyshortcuts": shortcut ? hint.ariaKeyshortcuts : children.props["aria-keyshortcuts"],
    ref: composedField,
  });

  const wrapClass = cn(
    "relative inline-flex max-w-full",
    fullWidth && !group && "w-full",
    group && "relative flex h-full min-w-0 flex-1 items-center",
    "[--ok-radius-outer:var(--ok-radius-control)] [--ok-inset:var(--ok-chip-room)]",
    INPUT_TOKENS[lookSize],
  );

  const innerTree = (
    <>
      {child}
      {hasStart ? (
        <div
          ref={startBox}
          data-slot="input-start"
          className={cn(
            "absolute inset-y-0 flex items-center gap-(--ok-input-gap)",
            startButton ? "start-(--ok-chip-room)" : "start-(--ok-input-px)",
            !onIconPress && "pointer-events-none",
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
      {hasSuffix || hasEndControl ? (
        <div
          data-slot="input-end"
          className={cn(
            "absolute inset-y-0 flex items-center gap-(--ok-input-gap)",
            hasEndControl ? "end-(--ok-chip-room)" : "end-(--ok-input-px)",
          )}
        >
          {hasSuffix ? (
            <span ref={suffixBox} dir="auto" data-slot="input-suffix" className={affixText}>
              {suffix}
            </span>
          ) : null}
          {end}
          {keyCap || clearable ? (
            <span className="grid items-center justify-items-center *:col-start-1 *:row-start-1">
              {clearable ? <span aria-hidden className="size-(--ok-input-clear)" /> : null}
              {keyCap ? (
                <kbd
                  aria-hidden
                  dir="ltr"
                  className="ok-step-2xs pointer-events-none inline-flex h-(--ok-badge-md) items-center gap-0.5 rounded-inner bg-(--ok-fill-1) px-1.5 font-sans leading-none text-muted-foreground [.peer:is(:focus,[data-filled])~div_&]:invisible"
                >
                  {hint.text}
                </kbd>
              ) : null}
              {clearable ? <InputClear className="me-0 size-(--ok-input-clear)" /> : null}
            </span>
          ) : null}
        </div>
      ) : null}
    </>
  );

  if (group) {
    return (
      <div
        ref={wrapper}
        data-slot="input-wrap"
        onInput={follow}
        style={measured}
        className={wrapClass}
      >
        {innerTree}
      </div>
    );
  }

  return (
    <InputGroupPrimitive ref={wrapper} onInput={follow} style={measured} className={wrapClass}>
      {innerTree}
    </InputGroupPrimitive>
  );
}

/**
 * An empty field has nothing to clear, so the button is not rendered then. Its name comes from the
 * messages, and a press is heard through the feedback seam like any other press.
 */
export function InputClear({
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
        "ok-press ok-focus-ring ok-hover relative order-1 me-(--ok-chip-room) inline-flex size-(--ok-input-clear) shrink-0 items-center justify-center rounded-inner text-muted-foreground transition-colors hover:text-foreground",
        "pointer-coarse:after:absolute pointer-coarse:after:inset-0 pointer-coarse:after:m-auto pointer-coarse:after:size-full pointer-coarse:after:min-h-(--ok-control-xs) pointer-coarse:after:min-w-(--ok-control-xs)",
        className,
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented && event.button === 0) emit("press", { source: "pointer" });
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && event.detail === 0) emit("press", { source: "keyboard" });
      }}
      {...props}
    >
      {children ?? <Icon icon={CloseIcon} className="size-3.5" />}
    </InputClearPrimitive>
  );
}

export { NO_NATIVE_CLEAR };
