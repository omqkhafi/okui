// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { Input, type InputProps } from "@/components/okui/input";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CircleIcon } from "@/lib/okui/icons/circle";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { EyeIcon } from "@/lib/okui/icons/eye";
import { EyeOffIcon } from "@/lib/okui/icons/eye-off";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { endButtonsMargin, squareButtonStyle } from "@/lib/okui/inset";
import {
  followsRule,
  randomPassword,
  strengthOf,
  type PasswordRule,
  type Strength,
} from "@/lib/okui/password";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<
  InputProps,
  | "type"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "clearable"
  | "characters"
  | "symbols"
  | "script"
  | "numerals"
  | "protocol"
  | "protocols"
  | "openProtocols"
  | "normalize"
  | "openable"
  | "onSearch"
  | "debounce"
  | "domains"
  | "addDomains"
  | "excludeDomains"
> & {
  value?: string;
  defaultValue?: string;
  /** Called with the password as it is typed, pasted or generated. */
  onValueChange?: (value: string) => void;
  /** A button at the end that shows what is typed and hides it again. On by default. */
  revealable?: boolean;
  /** Hides the password again when the field is left. */
  hideOnBlur?: boolean;
  /** While the pointer is over the button that shows the password, or it has the focus, the last
   * part of the password is shown and the rest stays hidden: `true` is the last third, a number is
   * the part, from 0 to 1. A password of one character is never shown this way. On by default;
   * `false` turns it off. */
  peek?: boolean | number;
  /** Says so, with an icon at the end and to a screen reader, while Caps Lock is on. On by default. */
  capsLockWarning?: boolean;
  /** A meter under the field of how strong the password is, from its length and the kinds of
   * character in it. It does not look the password up in a list of common ones. */
  strength?: boolean;
  /** Called with the strength, `0` for none and `1` weak to `4` strong, when it changes. */
  onStrengthChange?: (strength: Strength) => void;
  /** The weakest strength a password may have, `1` to `4`. A weaker one makes the field invalid. */
  minStrength?: 1 | 2 | 3 | 4;
  /** A list of rules under the field, each marked as the password meets it. A rule is `"length"`,
   * `"lower"`, `"upper"`, `"number"`, `"symbol"`, or your own `{ label, test }`. A password that
   * does not meet them all makes the field invalid. */
  rules?: PasswordRule[];
  /** The length the `"length"` rule asks for. */
  minLength?: number;
  /** The password this one is to repeat. A different one makes the field invalid, and the same one
   * is marked with a tick. */
  matches?: string;
  /** A button that writes a strong random password and shows it. Options: the `length` (16) and
   * whether it has `symbols`. */
  generate?: boolean | { length?: number; symbols?: boolean };
  /** A button that copies the password. */
  copyable?: boolean;
  /** What the field is for: `"login"` asks the browser for the saved password, `"signup"` for a new
   * one to be suggested. Left out, it is `"signup"` for a field with `strength`, `rules`,
   * `matches`, `minStrength` or `generate`, and `"login"` for the rest. `autoComplete` wins. */
  purpose?: "login" | "signup";
  /** Whether pasting is allowed. On by default, and it should stay on: blocking it makes people
   * choose shorter passwords. */
  allowPaste?: boolean;
  /** Takes the spaces off the ends when the field is left. */
  trim?: boolean;
};

export type { PasswordInputProps };

const has = (node: React.ReactNode) => node !== undefined && node !== null && node !== false;

// The part of the password that shows while the button is hovered: the last third.
const PEEK = 1 / 3;

const BUTTON =
  "ok-press ok-focus-ring ok-hover inline-flex shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40";

// The meter fills one more segment per level, in a color that warms as it goes.
const LEVEL_COLOR = [
  "",
  "bg-destructive",
  "bg-[var(--warning,var(--muted-foreground))]",
  "bg-[var(--success,var(--foreground))]/70",
  "bg-[var(--success,var(--foreground))]",
];

/**
 * A password field. It shows what is typed on request, warns about Caps Lock, and can show how
 * strong the password is, hold it to rules, ask for it to be repeated, and write a strong one. It
 * keeps nothing and sends nothing: the strength is worked out in the browser, from the text alone.
 */
function PasswordInput({
  value,
  defaultValue,
  onValueChange,
  revealable = true,
  hideOnBlur = false,
  peek = true,
  capsLockWarning = true,
  strength = false,
  onStrengthChange,
  minStrength,
  rules,
  minLength = 8,
  matches,
  generate = false,
  copyable = false,
  purpose,
  allowPaste = true,
  trim = false,
  prefix,
  suffix,
  size,
  disabled,
  readOnly,
  fullWidth,
  className,
  autoComplete,
  onChange,
  onBlur,
  onKeyDown,
  onKeyUp,
  onPaste,
  ref,
  ...props
}: PasswordInputProps) {
  const messages = useMessages();
  const field = React.useRef<HTMLInputElement>(null);
  const composed = useComposedRefs(ref, field);
  const id = React.useId();
  const rulesId = `${id}-rules`;
  const meterId = `${id}-strength`;

  const [mirror, setMirror] = React.useState(defaultValue ?? "");
  const text = value ?? mirror;
  const [shown, setShown] = React.useState(false);
  const [caps, setCaps] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const [peeking, setPeeking] = React.useState(false);
  // How the field pads its text, read when the peek starts, so what shows lines up with it.
  const [padding, setPadding] = React.useState<{ start: string; end: string } | null>(null);
  const selection = React.useRef<[number, number] | null>(null);

  const characters = [...text];
  const fraction = peek === true ? PEEK : peek === false ? 0 : Math.min(1, Math.max(0, peek));
  // The last part, and never the whole: one character has none to hide it with.
  const tail =
    characters.length < 2
      ? 0
      : Math.min(characters.length - 1, Math.max(1, Math.round(characters.length * fraction)));
  const peekable = revealable && fraction > 0;
  const peeked = peekable && peeking && !shown && tail > 0 && padding !== null;

  const level = strengthOf(text);
  const latest = React.useRef(onStrengthChange);
  React.useEffect(() => {
    latest.current = onStrengthChange;
  });
  const reported = React.useRef(level);
  React.useEffect(() => {
    if (reported.current === level) return;
    reported.current = level;
    latest.current?.(level);
  }, [level]);

  const labelOf = (rule: PasswordRule): string => {
    if (typeof rule === "object") return rule.label;
    switch (rule) {
      case "length":
        return messages.ruleLength(minLength);
      case "lower":
        return messages.ruleLower;
      case "upper":
        return messages.ruleUpper;
      case "number":
        return messages.ruleNumber;
      case "symbol":
        return messages.ruleSymbol;
    }
  };
  const results = (rules ?? []).map((rule) => ({
    label: labelOf(rule),
    met: followsRule(rule, text, minLength),
  }));
  const unmet = results.some((result) => !result.met);

  // What is wrong with the password, said once the person has left the field, and kept up to date
  // while it is wrong. An empty field is left to `required`.
  const problem = !text
    ? ""
    : unmet
      ? messages.passwordRules
      : minStrength !== undefined && level < minStrength
        ? messages.passwordWeak
        : matches !== undefined && text !== matches
          ? messages.passwordMismatch
          : "";
  const invalid = touched && problem !== "";
  React.useEffect(() => {
    field.current?.setCustomValidity(invalid ? problem : "");
  }, [invalid, problem]);

  const matched = matches !== undefined && text !== "" && text === matches;

  // Showing or hiding changes the type of the field, which can lose where the caret was.
  React.useLayoutEffect(() => {
    const input = field.current;
    if (selection.current && input && document.activeElement === input) {
      input.setSelectionRange(...selection.current);
    }
    selection.current = null;
  }, [shown]);

  // Writes a password into the field as if it was typed, so a form library or a parent that holds
  // the value hears of it through `onChange`.
  const write = (next: string) => {
    const input = field.current;
    // The setter of the prototype, not the one React watches on the element, so React sees the change.
    const writeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    if (!input || !writeValue) return;
    writeValue.call(input, next);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };

  const startPeek = () => {
    const input = field.current;
    if (!input) return;
    const style = getComputedStyle(input);
    setPadding({ start: style.paddingInlineStart, end: style.paddingInlineEnd });
    setPeeking(true);
  };

  const generateOptions = typeof generate === "object" ? generate : {};
  const signup =
    purpose === "signup" ||
    (purpose === undefined &&
      (strength ||
        rules !== undefined ||
        matches !== undefined ||
        minStrength !== undefined ||
        Boolean(generate)));
  const inactive = Boolean(disabled || readOnly);

  const group = (
    <span
      className="pointer-events-auto flex items-center gap-0.5"
      // Nothing follows the buttons, so they sit the same space from the edge as a button at the
      // start of a field does.
      style={endButtonsMargin(size)}
    >
      {capsLockWarning && caps ? (
        <span
          aria-hidden="true"
          title={messages.capsLockOn}
          className="inline-flex size-6 items-center justify-center text-muted-foreground"
        >
          <Icon icon={ArrowUpIcon} className="size-4" />
        </span>
      ) : null}
      {matched ? (
        <span
          aria-hidden="true"
          title={messages.passwordMatches}
          className="inline-flex size-6 items-center justify-center text-[var(--success,currentColor)]"
        >
          <Icon icon={CheckIcon} className="size-4" />
        </span>
      ) : null}
      {generate ? (
        <button
          type="button"
          aria-label={messages.generatePassword}
          title={messages.generatePassword}
          disabled={inactive}
          style={squareButtonStyle(size)}
          className={BUTTON}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => {
            write(randomPassword(generateOptions));
            // What was written is shown, or it could not be copied by hand.
            setShown(true);
          }}
        >
          <Icon icon={MagicWandIcon} className="size-4" />
        </button>
      ) : null}
      {copyable ? (
        <button
          type="button"
          aria-label={copied ? messages.copiedPassword : messages.copyPassword}
          title={copied ? messages.copiedPassword : messages.copyPassword}
          disabled={disabled || text === ""}
          style={squareButtonStyle(size)}
          className={BUTTON}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => {
            void navigator.clipboard?.writeText(text).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          <Icon icon={copied ? CheckIcon : CopyIcon} className="size-4" />
        </button>
      ) : null}
      {revealable ? (
        <button
          type="button"
          aria-label={messages.showPassword}
          title={messages.showPassword}
          aria-pressed={shown}
          disabled={disabled}
          style={squareButtonStyle(size)}
          className={BUTTON}
          // The field keeps the focus and its caret.
          onPointerDown={(event) => event.preventDefault()}
          onPointerEnter={() => startPeek()}
          onPointerLeave={() => setPeeking(false)}
          onFocus={() => startPeek()}
          onBlur={() => setPeeking(false)}
          onClick={() => {
            const input = field.current;
            if (input && document.activeElement === input) {
              selection.current = [input.selectionStart ?? 0, input.selectionEnd ?? 0];
            }
            setShown((now) => !now);
          }}
        >
          <Icon icon={shown ? EyeOffIcon : EyeIcon} className="size-4" />
        </button>
      ) : null}
    </span>
  );
  const end =
    has(suffix) ||
    (capsLockWarning && caps) ||
    matched ||
    revealable ||
    Boolean(generate) ||
    copyable ? (
      <span className="flex items-center gap-1.5">
        {has(suffix) ? <span>{suffix}</span> : null}
        {group}
      </span>
    ) : undefined;

  const describedBy =
    [props["aria-describedby"], rules ? rulesId : undefined, strength ? meterId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const status = [
    capsLockWarning && caps ? messages.capsLockOn : "",
    matched ? messages.passwordMatches : "",
  ]
    .filter(Boolean)
    .join(". ");

  const field_ = (
    <>
      <Input
        ref={composed}
        type={revealable && shown ? "text" : "password"}
        alwaysLeft
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete={autoComplete ?? (signup ? "new-password" : "current-password")}
        size={size}
        fullWidth={fullWidth}
        disabled={disabled}
        readOnly={readOnly}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={props["aria-invalid"] ?? (invalid ? true : undefined)}
        aria-describedby={describedBy}
        onChange={(event) => {
          onChange?.(event);
          setMirror(event.currentTarget.value);
          onValueChange?.(event.currentTarget.value);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setCaps(false);
          setTouched(true);
          if (trim && text !== text.trim()) write(text.trim());
          if (hideOnBlur) setShown(false);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (capsLockWarning) setCaps(event.getModifierState("CapsLock"));
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event);
          if (capsLockWarning) setCaps(event.getModifierState("CapsLock"));
        }}
        onPaste={(event) => {
          onPaste?.(event);
          if (!allowPaste) event.preventDefault();
        }}
        prefix={prefix}
        suffix={end}
        className={cn(peeked && "text-transparent caret-foreground", className)}
        {...props}
      />
      {peeked ? (
        <div
          aria-hidden="true"
          dir="ltr"
          style={{ paddingInlineStart: padding.start, paddingInlineEnd: padding.end }}
          className="ok-text pointer-events-none absolute inset-px flex items-center overflow-hidden whitespace-pre pb-0.5 text-base text-foreground md:text-sm"
        >
          {"•".repeat(characters.length - tail) +
            characters.slice(characters.length - tail).join("")}
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {status}
      </span>
    </>
  );
  // The part that is shown sits over the field, so the two share a box.
  const input = peekable ? (
    <div className={cn("relative inline-flex max-w-full", fullWidth ? "w-full" : "w-80")}>
      {field_}
    </div>
  ) : (
    field_
  );

  if (!strength && !rules) return input;

  return (
    <div className={cn("flex flex-col gap-2", fullWidth ? "w-full" : "w-80")}>
      {input}
      {strength ? (
        <div className="flex flex-col gap-1" id={meterId}>
          <div
            role="meter"
            aria-label={messages.passwordStrength}
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={level}
            aria-valuetext={level > 0 ? messages.strengthLevels[level - 1] : undefined}
            className="flex gap-1"
          >
            {[1, 2, 3, 4].map((segment) => (
              <span
                key={segment}
                className={cn(
                  "h-1 flex-1 rounded-full bg-border transition-colors",
                  segment <= level && LEVEL_COLOR[level],
                )}
              />
            ))}
          </div>
          <span aria-live="polite" className="min-h-4 text-xs text-muted-foreground">
            {level > 0 ? messages.strengthLevels[level - 1] : ""}
          </span>
        </div>
      ) : null}
      {rules ? (
        <ul
          id={rulesId}
          aria-label={messages.passwordRequirements}
          className="m-0 flex list-none flex-col gap-1 p-0"
        >
          {results.map((result) => (
            <li
              key={result.label}
              data-met={result.met ? "" : undefined}
              className={cn(
                "flex items-center gap-2 text-xs text-muted-foreground",
                result.met && "text-foreground",
                !result.met && touched && "text-destructive",
              )}
            >
              <Icon icon={result.met ? CheckIcon : CircleIcon} className="size-3.5 shrink-0" />
              <span>{result.label}</span>
              <span className="sr-only">{result.met ? messages.ruleMet : messages.ruleUnmet}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export { PasswordInput };
