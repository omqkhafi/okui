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

import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";
import { useFlatFieldLook, type FlatVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { formatCountdown, groupSizes, shownCharacter } from "@/lib/okui/code";
import { controlSize, fieldStep } from "@/lib/okui/control";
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
  /** Adds the soft halo around the box typing goes to, as `focusRing` does on an `Input`. Off by
   * default: the mark that glides from box to box is enough. A `FieldLookProvider` can set it. */
  focusRing?: boolean;
  /** A `bare` code only: a thin line under the box typing goes to, in the mark color. A bare code
   * shows nothing but the blinking caret without it, so use it unless the place itself shows that
   * a code is asked for. It means nothing on `soft`, which always draws its mark. */
  focusLine?: boolean;
  /** How the boxes look: `soft` (default), a fill with no edge, or `bare`, with no box: the
   * characters alone, and a dot where one is still to be typed. */
  variant?: FlatVariant;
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

// Component tokens (rule 13), declared once on the root and read by every part:
//   --ok-code-gap    the space between two boxes, and between a box and the dash of a group
//   --ok-code-cell   the side of a box: the height of the field's control size, so a code of a size
//                    is as high as an Input of it and its boxes are square
const CELL_TOKENS: Record<CodeSize, string> = {
  xs: "[--ok-code-gap:var(--ok-space-stack-sm)] [--ok-code-cell:var(--ok-control-xs)]",
  sm: "[--ok-code-gap:var(--ok-space-stack-sm)] [--ok-code-cell:var(--ok-control-sm)]",
  default: "[--ok-code-gap:var(--ok-space-stack-sm)] [--ok-code-cell:var(--ok-control-md)]",
  lg: "[--ok-code-gap:var(--ok-space-stack-sm)] [--ok-code-cell:var(--ok-control-lg)]",
  xl: "[--ok-code-gap:var(--ok-space-stack-sm)] [--ok-code-cell:var(--ok-control-xl)]",
  "2xl": "[--ok-code-gap:var(--ok-space-stack-sm)] [--ok-code-cell:var(--ok-control-2xl)]",
};

// The mark that shows where typing goes is one box that glides from box to box, not an edge on each:
// the focus mark of a field, always drawn (a code has no pointer focus to tell apart). An invalid
// code turns it red. `soft` draws the 1px ring set off the fill; `bare` draws nothing unless
// `focusLine` (a line under the box) or `focusRing` (the halo) asks for it.
const GLIDER = [
  "pointer-events-none absolute start-0 top-0 z-(--ok-z-raised)",
  "rounded-(--ok-radius-control)",
  "[--ok-mark:var(--ok-field-mark,var(--ok-ring-color))] contrast-more:[--ok-mark:var(--ok-field-mark,var(--foreground))]",
  "group-data-[invalid]/code:[--ok-mark:var(--destructive)]",
  "transition-[translate,width,height,opacity] duration-(--ok-dur-menu) ease-(--ok-ease-out) motion-reduce:transition-none",
].join(" ");
const GLIDER_MARK: Record<FlatVariant, string> = {
  soft: "outline-1 outline-solid outline-offset-2 outline-(--ok-mark) contrast-more:outline-2",
  bare: "",
};
const GLIDER_LINE =
  "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-(--ok-mark) contrast-more:after:h-0.5";
const GLIDER_HALO = "ring-2 ring-ring/25 group-data-[invalid]/code:ring-destructive/25";

// A box is a control of the field's size: the soft look is the fill of an Input, one step deeper
// under the pointer, tinted when the code is right or wrong. The bare look has no box at all.
const CELL = [
  "ok-text group relative flex shrink-0 items-center justify-center tabular-nums text-foreground",
  "aspect-square",
  "data-disabled:opacity-50",
].join(" ");
const CELL_LOOK: Record<FlatVariant, string> = {
  soft: [
    "rounded-(--ok-radius-control) bg-(--ok-fill-2) forced-colors:border",
    "transition-[background-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
    "hover:bg-(--ok-fill-3)",
    "group-data-[success]/code:bg-success/10 group-data-[success]/code:hover:bg-success/15",
    "group-data-[invalid]/code:bg-destructive/12 group-data-[invalid]/code:hover:bg-destructive/16",
  ].join(" "),
  bare: [
    "bg-transparent outline-none forced-colors:border",
    "group-data-[invalid]/code:text-destructive",
  ].join(" "),
};

// A bare box that is still to be typed shows a dot, so the places are told apart.
const DOT = "size-1 rounded-full bg-(--ok-fill-strong) group-data-[fake-caret]:hidden";

// The resend button is a quiet text button two control sizes below the field, held at `xs`.
const RESEND: Record<CodeSize, "xs" | "sm" | "default" | "lg"> = {
  xs: "xs",
  sm: "xs",
  default: "xs",
  lg: "sm",
  xl: "default",
  "2xl": "lg",
};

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
  focusLine = false,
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
  const { variant, focusRing } = useFlatFieldLook({ variant: ownVariant, focusRing: ownRing });
  const step = fieldStep(size);
  const { text: cellText } = controlSize(step);
  const resend = RESEND[size];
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

  // A bare code draws a mark only when asked to: a line under the box, or the halo.
  const markShown = variant === "soft" || focusLine || focusRing;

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
              className="block h-0.5 w-(--ok-code-gap) rounded-full bg-muted-foreground"
            />
          </OTPInputSeparator>
        ) : null}
        <OTPInputGroup className="flex items-center gap-(--ok-code-gap)">
          {slots.map((slot) => (
            <OTPInputSlot
              key={slot}
              index={slot}
              className={cn(CELL, "h-(--ok-code-cell)", cellText, CELL_LOOK[variant])}
            >
              {text[slot] ? (
                <span
                  key={`${slot}${text[slot]}${revealed === slot}`}
                  className={cn(typing && "ok-roll")}
                >
                  {shownCharacter(text[slot], { mask, revealed: revealed === slot })}
                </span>
              ) : null}
              {variant === "bare" && !text[slot] ? (
                <span aria-hidden="true" className={DOT} />
              ) : null}
              <span
                aria-hidden="true"
                className="hidden h-lh w-px animate-pulse bg-foreground group-data-[fake-caret]:block motion-reduce:animate-none"
              />
            </OTPInputSlot>
          ))}
        </OTPInputGroup>
      </React.Fragment>
    );
  });

  return (
    <div
      className={cn("inline-flex flex-col gap-(--ok-space-stack-md)", CELL_TOKENS[size], className)}
      data-slot="code-input"
    >
      <div className="flex items-center gap-(--ok-space-stack-md)">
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
          className="ok-shake group/code relative flex items-center gap-(--ok-code-gap)"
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
          {markShown ? (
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
              className={cn(
                GLIDER,
                GLIDER_MARK[variant],
                variant === "bare" && focusLine && GLIDER_LINE,
                focusRing && GLIDER_HALO,
              )}
            />
          ) : null}
        </OTPInput>
        {loading ? <Loader size="sm" /> : null}
      </div>
      {wrong && error ? (
        <p id={errorId} role="alert" className="ok-text text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {resendAfter !== undefined ? (
        <div className="ok-text flex items-center gap-(--ok-space-stack-sm) text-sm text-muted-foreground">
          {left > 0 ? (
            <span aria-live="off">{messages.resendIn(formatCountdown(left))}</span>
          ) : (
            <Button
              type="button"
              variant="link"
              size={resend}
              disabled={disabled}
              onClick={() => {
                onResend?.();
                setLeft(resendAfter);
              }}
              className="px-0 text-foreground"
            >
              {messages.resendCode}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

export { CodeInput };
