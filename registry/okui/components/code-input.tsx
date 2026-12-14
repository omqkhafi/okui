// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
  type OTPInputPattern,
} from "@ui-sdk/react/otp-input";
import * as React from "react";

import { Loader } from "@/components/okui/loader";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { formatCountdown, groupSizes, shownCharacter } from "@/lib/okui/code";
import { FIELD_MARK_SLOT, TEXT_FIELD_LOOK } from "@/lib/okui/look-maps";
import { cn } from "@/lib/utils";

type CodeSize = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

type CodeInputProps = {
  /** How many characters the code has, one box each. */
  length?: number;
  /** The sizes of the groups the boxes are in, with a dash between them: `[3, 3]` is `123 – 456`.
   * They must add up to `length`, or the code is one group. */
  groups?: number[];
  /** Which characters it takes: `"digits"`, `"letters"`, `"alphanumeric"`, or a regular expression
   * each character must match, like `/[0-9A-F]/i`. Anything else typed or pasted is ignored. Digits
   * of another numeral system become Western ones, and spaces and dashes in a pasted code go. */
  pattern?: OTPInputPattern;
  /** Writes letters in capitals, and keeps them so in the value. */
  uppercase?: boolean;
  value?: string;
  defaultValue?: string;
  /** Called with the code as it is typed, pasted or filled in. */
  onValueChange?: (value: string) => void;
  /** Called with the whole code when every box is full, again if a full code is changed. */
  onComplete?: (value: string) => void;
  /** Submits the form the field is in when the code is full. It is checked like any submit. */
  autoSubmit?: boolean;
  autoFocus?: boolean;
  size?: CodeSize;
  /** Puts a soft halo around the box typing goes to, as `focusRing` does on an `Input`. Off by
   * default: the edge that glides from box to box is enough. A `FieldLookProvider` can set it. */
  focusRing?: boolean;
  /** How the boxes look: `outline`, `soft` (default) with a fill and no edge, or `bare` with a line
   * under each character. */
  variant?: FieldVariant;
  /** Shows a dot in place of each character, and the one just typed for a moment. It hides the
   * characters on the screen only: the field still holds them, and a screen reader reads them. */
  mask?: boolean;
  /** Marks the code as wrong. It is on while there is an `error`. The boxes turn red and shake. */
  invalid?: boolean;
  /** Marks the code as right: the boxes take the color of success. */
  success?: boolean;
  /** A spinner beside the boxes while the code is checked. */
  loading?: boolean;
  /** Why the code is wrong, under the boxes, tied to the field for a screen reader. */
  error?: React.ReactNode;
  /** Seconds before the code can be sent again. A countdown shows, then a button. */
  resendAfter?: number;
  /** Called when the button that sends the code again is pressed. The countdown starts again. */
  onResend?: () => void;
  name?: string;
  form?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  inputMode?: "decimal" | "none" | "numeric" | "tel" | "text";
  /** `"one-time-code"` by default, so a phone offers the code from a message. */
  autoComplete?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

export type { CodeInputProps };

// The box of each size is wider than a text field of the same size: a code is read a character at
// a time, and a box the height of a text field would be too narrow for its digit.
const BOX: Record<CodeSize, string> = {
  xs: "size-7 text-sm",
  sm: "size-9 text-base",
  default: "size-11 text-lg",
  lg: "size-12 text-xl",
  xl: "size-14 text-2xl",
  "2xl": "size-16 text-3xl",
};
const RADIUS: Record<CodeSize, string> = {
  xs: "rounded-(--ok-radius-control-xs)",
  sm: "rounded-(--ok-radius-control-sm)",
  default: "rounded-(--ok-radius-control)",
  lg: "rounded-(--ok-radius-control-lg)",
  xl: "rounded-(--ok-radius-control-xl)",
  "2xl": "rounded-(--ok-radius-control-2xl)",
};

// The edge that shows where typing goes is one box that glides from slot to slot, not a border on
// each: it is the focus mark of the look (look-maps.ts), and with `focusRing` a soft halo sits
// against it. An invalid code turns the mark red.
const RING = [
  "pointer-events-none absolute start-0 top-0 z-10",
  "transition-[translate,width,height,opacity] duration-(--ok-dur-menu) ease-(--ok-ease-out) motion-reduce:transition-none",
  "group-data-[invalid]/code:[--ok-mark:var(--destructive)]",
].join(" ");
const HALO: Record<FieldVariant, string> = {
  outline: [
    "[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
    "group-data-[invalid]/code:[outline-color:color-mix(in_oklab,var(--destructive)_25%,transparent)]",
  ].join(" "),
  soft: [
    "ring-2 ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
    "group-data-[invalid]/code:ring-[color-mix(in_oklab,var(--destructive)_25%,transparent)]",
  ].join(" "),
  bare: [
    "[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
    "group-data-[invalid]/code:[outline-color:color-mix(in_oklab,var(--destructive)_25%,transparent)]",
  ].join(" "),
};

// The same three looks as an Input, drawn on each box. `soft` is a fill with no edge, and the edge
// comes back when the code is invalid. `bare` keeps only a line under each character.
const SLOT_VARIANT: Record<FieldVariant, string> = {
  ...TEXT_FIELD_LOOK,
  bare: "rounded-none border-0 border-b bg-transparent hover:bg-transparent data-filled:bg-transparent",
};

const SLOT = [
  "group relative flex shrink-0 items-center justify-center border border-(--ok-edge) bg-input/30 tabular-nums text-foreground",
  "[--ok-edge:var(--border-strong,var(--border))]",
  "transition-[border-color,background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "hover:border-[color-mix(in_oklab,var(--ok-edge)_50%,var(--foreground))]",
  "data-filled:bg-input/50",
  "group-data-[success]/code:border-[color:var(--success,var(--ok-edge))]",
  "group-data-[invalid]/code:border-destructive group-data-[invalid]/code:hover:border-destructive",
  "data-disabled:opacity-50",
].join(" ");

/**
 * A one-time code, a PIN or a recovery code: one box for each character over one real field, so a
 * pasted or autofilled code fills them all, and the selection, undo and form behave as in any
 * field. It reads left to right in every language.
 */
function CodeInput({
  length = 6,
  groups,
  pattern = "digits",
  uppercase = false,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  autoSubmit = false,
  autoFocus,
  size = "default",
  focusRing: ownRing,
  variant: ownVariant,
  mask = false,
  invalid,
  success = false,
  loading = false,
  error,
  resendAfter,
  onResend,
  name,
  form,
  required,
  disabled,
  readOnly,
  inputMode,
  autoComplete = "one-time-code",
  id,
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
}: CodeInputProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const root = React.useRef<HTMLDivElement>(null);
  const errorId = React.useId();
  const sizes = groupSizes(length, groups);

  const [own, setOwn] = React.useState(defaultValue ?? "");
  const text = value ?? own;
  const wrong = invalid ?? (error !== undefined && error !== null && error !== false);

  // The character just typed shows for a moment in a masked code.
  const [revealed, setRevealed] = React.useState<number | null>(null);
  const before = React.useRef(text.length);
  React.useEffect(() => {
    const grew = text.length > before.current;
    before.current = text.length;
    if (!mask || !grew) {
      setRevealed(null);
      return;
    }
    setRevealed(text.length - 1);
    const timer = setTimeout(() => setRevealed(null), 800);
    return () => clearTimeout(timer);
  }, [text, mask]);

  // The edge that glides: it follows the box typing goes to, which the part marks with
  // `data-active`. It appears where the first box is, and from then on moves.
  const [ring, setRing] = React.useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    visible: false,
    snap: true,
  });
  React.useEffect(() => {
    const element = root.current;
    if (!element) return;
    const follow = () => {
      const slot = element.querySelector<HTMLElement>("[data-slot=otp-input-slot][data-active]");
      setRing((now) =>
        slot
          ? {
              x: slot.offsetLeft,
              y: slot.offsetTop,
              width: slot.offsetWidth,
              height: slot.offsetHeight,
              visible: true,
              snap: !now.visible,
            }
          : { ...now, visible: false, snap: false },
      );
    };
    const observer = new MutationObserver(follow);
    observer.observe(element, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-active"],
    });
    follow();
    return () => observer.disconnect();
  }, [length, size, groups]);

  // Characters roll in once the person has started typing, not when the page loads with a code.
  const [typing, setTyping] = React.useState(false);

  // The wait before the code can be sent again.
  const [left, setLeft] = React.useState(resendAfter ?? 0);
  React.useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  const groupsOf = sizes.map((count, position) => {
    const first = sizes.slice(0, position).reduce((total, size) => total + size, 0);
    const slots = Array.from({ length: count }, (_, offset) => first + offset);
    return (
      <React.Fragment key={position}>
        {position > 0 ? (
          <OTPInputSeparator className="flex items-center">
            <span
              aria-hidden="true"
              className="block h-0.5 w-2.5 rounded-full bg-muted-foreground"
            />
          </OTPInputSeparator>
        ) : null}
        <OTPInputGroup className="flex items-center gap-2">
          {slots.map((slot) => (
            <OTPInputSlot
              key={slot}
              index={slot}
              className={cn(SLOT, BOX[size], RADIUS[size], SLOT_VARIANT[variant])}
            >
              {text[slot] ? (
                <span
                  key={`${slot}${text[slot]}${revealed === slot}`}
                  className={cn(typing && "ok-roll")}
                >
                  {shownCharacter(text[slot], { mask, revealed: revealed === slot })}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                className="hidden h-[1.1em] w-px animate-pulse bg-foreground group-data-[fake-caret]:block motion-reduce:animate-none"
              />
            </OTPInputSlot>
          ))}
        </OTPInputGroup>
      </React.Fragment>
    );
  });

  return (
    <div className={cn("inline-flex flex-col gap-3", className)} data-slot="code-input">
      <div className="flex items-center gap-3">
        <OTPInput
          ref={root}
          dir="ltr"
          id={id}
          maxLength={length}
          pattern={pattern}
          inputMode={inputMode}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          value={text}
          defaultValue={defaultValue}
          aria-label={label ?? (labelledBy ? undefined : messages.verificationCode)}
          aria-labelledby={labelledBy}
          aria-describedby={
            [describedBy, wrong && error ? errorId : undefined].filter(Boolean).join(" ") ||
            undefined
          }
          aria-errormessage={wrong && error ? errorId : undefined}
          aria-invalid={wrong ? true : undefined}
          aria-busy={loading ? true : undefined}
          data-invalid={wrong ? "" : undefined}
          data-success={success && !wrong ? "" : undefined}
          className="ok-shake group/code relative flex items-center gap-2"
          onFocus={() => setTyping(true)}
          onValueChange={(next) => {
            const changed = uppercase ? next.toUpperCase() : next;
            setOwn(changed);
            onValueChange?.(changed);
          }}
          onValueCommit={(whole) => {
            const code = uppercase ? whole.toUpperCase() : whole;
            onComplete?.(code);
            if (autoSubmit) root.current?.querySelector("input")?.form?.requestSubmit();
          }}
        >
          {groupsOf}
          <span
            aria-hidden="true"
            data-slot="code-ring"
            style={{
              translate: `${ring.x}px ${ring.y}px`,
              width: ring.width,
              height: ring.height,
              opacity: ring.visible ? 1 : 0,
              ...(ring.snap ? { transitionDuration: "0ms" } : null),
            }}
            className={cn(RING, RADIUS[size], FIELD_MARK_SLOT[variant], focusRing && HALO[variant])}
          />
        </OTPInput>
        {loading ? <Loader size="sm" /> : null}
      </div>
      {wrong && error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {resendAfter !== undefined ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {left > 0 ? (
            <span aria-live="off">{messages.resendIn(formatCountdown(left))}</span>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                onResend?.();
                setLeft(resendAfter);
              }}
              className="ok-press ok-focus-ring rounded-sm text-foreground underline-offset-4 hover:underline disabled:pointer-events-none disabled:opacity-50"
            >
              {messages.resendCode}
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

export { CodeInput };
