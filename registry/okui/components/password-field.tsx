// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AdornedFieldShell, InputControl } from "@/components/okui/input-control";
import type { ExpandingKind } from "@/components/okui/input-expand";
import { useInputGroup } from "@/components/okui/input-context";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CircleIcon } from "@/lib/okui/icons/circle";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { EyeIcon } from "@/lib/okui/icons/eye";
import { EyeOffIcon } from "@/lib/okui/icons/eye-off";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { controlSize, fieldStep, type ControlSize } from "@/lib/okui/control";
import {
  fieldClass,
  groupedFieldClass,
  hasAffix,
  INPUT_ZOOM,
  type FieldLookProps,
  type NativeTextFieldProps,
} from "@/lib/okui/input-core";
import {
  followsRule,
  randomPassword,
  strengthOf,
  type PasswordRule,
  type Strength,
} from "@/lib/okui/password";
import { cn } from "@/lib/utils";

const PASSWORD_PART = Symbol("okui.password-part");
const PEEK = 1 / 3;

type PasswordPartKind = "input" | "action" | "strength" | "rules";

type Marked = { [PASSWORD_PART]?: PasswordPartKind };

const PART: Record<
  ControlSize,
  { tokens: string; button: "icon-xs" | "icon-sm" | "icon" | "icon-lg" }
> = {
  xs: {
    tokens:
      "[--ok-password-field-field:var(--ok-control-xs)] [--ok-password-field-gap:var(--ok-control-xs-gap)] [--ok-password-field-icon:var(--ok-control-xs-icon)] [--ok-password-field-part:var(--ok-control-xs)]",
    button: "icon-xs",
  },
  sm: {
    tokens:
      "[--ok-password-field-field:var(--ok-control-sm)] [--ok-password-field-gap:var(--ok-control-sm-gap)] [--ok-password-field-icon:var(--ok-control-sm-icon)] [--ok-password-field-part:var(--ok-control-xs)]",
    button: "icon-xs",
  },
  md: {
    tokens:
      "[--ok-password-field-field:var(--ok-control-md)] [--ok-password-field-gap:var(--ok-control-md-gap)] [--ok-password-field-icon:var(--ok-control-md-icon)] [--ok-password-field-part:var(--ok-control-xs)]",
    button: "icon-xs",
  },
  lg: {
    tokens:
      "[--ok-password-field-field:var(--ok-control-lg)] [--ok-password-field-gap:var(--ok-control-lg-gap)] [--ok-password-field-icon:var(--ok-control-lg-icon)] [--ok-password-field-part:var(--ok-control-sm)]",
    button: "icon-sm",
  },
  xl: {
    tokens:
      "[--ok-password-field-field:var(--ok-control-xl)] [--ok-password-field-gap:var(--ok-control-xl-gap)] [--ok-password-field-icon:var(--ok-control-xl-icon)] [--ok-password-field-part:var(--ok-control-md)]",
    button: "icon",
  },
  "2xl": {
    tokens:
      "[--ok-password-field-field:var(--ok-control-2xl)] [--ok-password-field-gap:var(--ok-control-2xl-gap)] [--ok-password-field-icon:var(--ok-control-2xl-icon)] [--ok-password-field-part:var(--ok-control-lg)]",
    button: "icon-lg",
  },
};

const END_ROOM =
  "me-[calc((var(--ok-password-field-field)-var(--ok-password-field-part))/2-var(--ok-password-field-gap)*2)]";
const MARK =
  "inline-flex size-(--ok-password-field-part) shrink-0 items-center justify-center text-muted-foreground";
const BUTTON = "text-muted-foreground hover:text-foreground";
const LEVEL_COLOR = ["", "bg-destructive", "bg-warning", "bg-success/70", "bg-success"];

const has = (node: React.ReactNode) => node !== undefined && node !== null && node !== false;

function partKind(node: React.ReactNode): PasswordPartKind | undefined {
  if (!React.isValidElement(node)) return undefined;
  return (node.type as Marked)[PASSWORD_PART];
}

/** Direct children of the root, unwrapping one level of `Fragment`. */
function directChildren(children: React.ReactNode): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child) && child.type === React.Fragment) {
      React.Children.forEach((child.props as { children?: React.ReactNode }).children, (inner) => {
        out.push(inner);
      });
      return;
    }
    out.push(child);
  });
  return out;
}

function mark<T extends React.ElementType>(component: T, kind: PasswordPartKind): T {
  (component as unknown as Marked)[PASSWORD_PART] = kind;
  return component;
}

/**
 * Native `<input>` attributes owned by the password input, not by the root.
 */
type PasswordNativeInputProps = Omit<
  NativeTextFieldProps,
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "disabled"
  | "readOnly"
  | "size"
  | "variant"
  | "focusRing"
  | "focusLine"
  | "fullWidth"
  | "alwaysLeft"
  | "children"
> & {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
};

type PasswordFieldRootBaseProps = Omit<FieldLookProps, "alwaysLeft"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  hideOnBlur?: boolean;
  peek?: boolean | number;
  capsLockWarning?: boolean;
  onStrengthChange?: (strength: Strength) => void;
  minStrength?: 1 | 2 | 3 | 4;
  matches?: string;
  purpose?: "login" | "signup";
  allowPaste?: boolean;
  trim?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Always targets the PasswordField root container in both default and compound modes. */
  className?: string;
};

/** Compound mode: native input attributes belong on `PasswordFieldInput`. */
type PasswordFieldCompoundProps = PasswordFieldRootBaseProps & {
  children: React.ReactNode;
} & {
  [K in Exclude<keyof PasswordNativeInputProps, "className" | "ref">]?: never;
} & {
  ref?: never;
  inputClassName?: never;
};

/** Default composition: native attributes and `inputClassName` target the input. */
type PasswordFieldDefaultProps = PasswordFieldRootBaseProps &
  Omit<PasswordNativeInputProps, "className"> & {
    children?: undefined;
    /** Targets the underlying input in default composition mode. */
    inputClassName?: string;
  };

/** Props of `PasswordField`. */
export type PasswordFieldProps = PasswordFieldCompoundProps | PasswordFieldDefaultProps;

/** Props of the password input part. */
export type PasswordFieldInputProps = PasswordNativeInputProps;

/** Props of the show/hide toggle. */
export type PasswordFieldToggleProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "type" | "children"
>;

/** Props of the strength meter. */
export type PasswordFieldStrengthProps = React.ComponentPropsWithoutRef<"div">;

/** Props of the rules list. */
export type PasswordFieldRulesProps = Omit<React.ComponentPropsWithoutRef<"ul">, "children"> & {
  rules: readonly PasswordRule[];
  minLength?: number;
};

/** Props of the generate button. */
export type PasswordFieldGenerateProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "type" | "children"
> & {
  length?: number;
  symbols?: boolean;
};

/** Props of the copy button. */
export type PasswordFieldCopyProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "type" | "children"
>;

type PasswordFieldContextValue = {
  value: string;
  setValue: (next: string, fromInput?: boolean) => void;
  shown: boolean;
  setShown: React.Dispatch<React.SetStateAction<boolean>>;
  caps: boolean;
  setCaps: React.Dispatch<React.SetStateAction<boolean>>;
  peeking: boolean;
  setPeeking: React.Dispatch<React.SetStateAction<boolean>>;
  padding: { start: string; end: string } | null;
  setPadding: React.Dispatch<React.SetStateAction<{ start: string; end: string } | null>>;
  fieldRef: React.RefObject<HTMLInputElement | null>;
  size: FieldLookProps["size"];
  variant: NonNullable<FieldLookProps["variant"]>;
  focusRing: boolean;
  focusLine: boolean;
  fullWidth: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  hideOnBlur: boolean;
  peek: boolean | number;
  capsLockWarning: boolean;
  minStrength?: 1 | 2 | 3 | 4;
  matches?: string;
  autoComplete: string;
  allowPaste: boolean;
  trim: boolean;
  touched: boolean;
  setTouched: React.Dispatch<React.SetStateAction<boolean>>;
  meterId: string;
  rulesId: string;
  directStrength: boolean;
  directRules: boolean;
  rules?: readonly PasswordRule[];
  minLength: number;
  hoistActions: boolean;
  hoisted: React.ReactNode[];
  registerInput: (id: string) => void;
  write: (next: string) => void;
};

const PasswordFieldContext = React.createContext<PasswordFieldContextValue | null>(null);

function usePasswordField(part: string): PasswordFieldContextValue {
  const ctx = React.useContext(PasswordFieldContext);
  if (!ctx) {
    throw new Error(`${part} must be rendered inside PasswordField.`);
  }
  return ctx;
}

function writeInput(input: HTMLInputElement | null, next: string) {
  const writeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  if (!input || !writeValue) return;
  writeValue.call(input, next);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * A password field. Default mode draws the input and the show/hide toggle. Compound mode takes
 * `PasswordFieldInput` and the other parts as children.
 */
export function PasswordField(props: PasswordFieldProps) {
  const {
    className,
    size = "default",
    variant: ownVariant,
    focusRing: ownRing,
    focusLine = false,
    fullWidth = false,
    value,
    defaultValue = "",
    onValueChange,
    hideOnBlur = false,
    peek = true,
    capsLockWarning = true,
    onStrengthChange,
    minStrength,
    matches,
    purpose,
    allowPaste = true,
    trim = false,
    disabled,
    readOnly,
    children,
    inputClassName,
    ...native
  } = props as PasswordFieldDefaultProps & PasswordFieldCompoundProps;

  const group = useInputGroup();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const lookSize = group?.size ?? size;
  const lookVariant = group?.variant ?? variant;

  const id = React.useId();
  const meterId = `${id}-strength`;
  const rulesId = `${id}-rules`;
  const fieldRef = React.useRef<HTMLInputElement>(null);
  const registeredInputIdRef = React.useRef<string | null>(null);

  const [own, setOwn] = React.useState(defaultValue);
  const text = value ?? own;
  const [shown, setShown] = React.useState(false);
  const [caps, setCaps] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const [peeking, setPeeking] = React.useState(false);
  const [padding, setPadding] = React.useState<{ start: string; end: string } | null>(null);

  const defaultMode = children === undefined;
  const tree = defaultMode ? (
    <>
      <PasswordFieldInput
        {...(native as PasswordFieldInputProps)}
        className={inputClassName}
        ref={(native as PasswordFieldInputProps).ref}
      />
      <PasswordFieldToggle />
    </>
  ) : (
    children
  );

  const parts = directChildren(tree);
  const directInputs = parts.filter((part) => partKind(part) === "input");
  if (directInputs.length > 1) {
    throw new Error("PasswordField accepts a single PasswordFieldInput.");
  }
  const hoistActions = directInputs.length === 1;
  const hoisted = hoistActions ? parts.filter((part) => partKind(part) === "action") : [];
  const directStrength = parts.some((part) => partKind(part) === "strength");
  const directRules = parts.find((part) => partKind(part) === "rules");
  const rulesProps = React.isValidElement<PasswordFieldRulesProps>(directRules)
    ? directRules.props
    : undefined;
  const directGenerate = parts.some(
    (part) =>
      React.isValidElement(part) &&
      partKind(part) === "action" &&
      (part.type as Marked)[PASSWORD_PART] === "action" &&
      part.type === PasswordFieldGenerate,
  );

  const signup =
    purpose === "signup" ||
    (purpose === undefined &&
      (matches !== undefined ||
        minStrength !== undefined ||
        directStrength ||
        Boolean(directRules) ||
        directGenerate));
  const autoComplete =
    (native as PasswordFieldInputProps).autoComplete ??
    (signup ? "new-password" : "current-password");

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

  const setValue = (next: string) => {
    setOwn(next);
    onValueChange?.(next);
  };

  const write = (next: string) => {
    writeInput(fieldRef.current, next);
    setValue(next);
  };

  const registerInput = React.useCallback((inputId: string) => {
    if (registeredInputIdRef.current && registeredInputIdRef.current !== inputId) {
      throw new Error("PasswordField accepts a single PasswordFieldInput.");
    }
    registeredInputIdRef.current = inputId;
  }, []);

  const ctx: PasswordFieldContextValue = {
    value: text,
    setValue,
    shown,
    setShown,
    caps,
    setCaps,
    peeking,
    setPeeking,
    padding,
    setPadding,
    fieldRef,
    size: lookSize,
    variant: lookVariant,
    focusRing,
    focusLine,
    fullWidth: group ? false : fullWidth,
    disabled,
    readOnly,
    hideOnBlur,
    peek,
    capsLockWarning,
    minStrength,
    matches,
    autoComplete,
    allowPaste,
    trim,
    touched,
    setTouched,
    meterId,
    rulesId,
    directStrength,
    directRules: Boolean(directRules),
    rules: rulesProps?.rules,
    minLength: rulesProps?.minLength ?? 8,
    hoistActions,
    hoisted,
    registerInput,
    write,
  };

  const rendered = hoistActions ? parts.filter((part) => partKind(part) !== "action") : parts;

  return (
    <PasswordFieldContext.Provider value={ctx}>
      <div
        data-slot="password-field"
        className={cn("flex flex-col gap-2", fullWidth && !group ? "w-full" : "w-80", className)}
      >
        {rendered}
      </div>
    </PasswordFieldContext.Provider>
  );
}

function PasswordFieldInputInner({
  className,
  prefix,
  suffix,
  autoComplete,
  onChange,
  onBlur,
  onKeyDown,
  onKeyUp,
  onPaste,
  ref,
  ...props
}: PasswordFieldInputProps) {
  const ctx = usePasswordField("PasswordFieldInput");
  const group = useInputGroup();
  const messages = useMessages();
  const inputId = React.useId();
  React.useEffect(() => {
    ctx.registerInput(inputId);
  }, [ctx, inputId]);

  const composed = useComposedRefs(ref, ctx.fieldRef);
  const lookSize = group?.size ?? ctx.size ?? "default";
  const lookVariant = group?.variant ?? ctx.variant;
  const step = fieldStep(lookSize);
  const part = PART[step];
  const characters = [...ctx.value];
  const fraction =
    ctx.peek === true ? PEEK : ctx.peek === false ? 0 : Math.min(1, Math.max(0, ctx.peek));
  const tail =
    characters.length < 2
      ? 0
      : Math.min(characters.length - 1, Math.max(1, Math.round(characters.length * fraction)));
  const peekable = fraction > 0 && ctx.hoisted.some((node) => partKind(node) === "action");
  const hasToggle = ctx.hoisted.some(
    (node) => React.isValidElement(node) && node.type === PasswordFieldToggle,
  );
  const peeked =
    hasToggle && peekable && ctx.peeking && !ctx.shown && tail > 0 && ctx.padding !== null;

  const unmet = ctx.rules?.some((rule) => !followsRule(rule, ctx.value, ctx.minLength)) ?? false;
  const level = strengthOf(ctx.value);
  const problem = !ctx.value
    ? ""
    : unmet
      ? messages.passwordRules
      : ctx.minStrength !== undefined && level < ctx.minStrength
        ? messages.passwordWeak
        : ctx.matches !== undefined && ctx.value !== ctx.matches
          ? messages.passwordMismatch
          : "";
  const invalid = ctx.touched && problem !== "";
  React.useEffect(() => {
    ctx.fieldRef.current?.setCustomValidity(invalid ? problem : "");
  }, [ctx.fieldRef, invalid, problem]);

  const matched = ctx.matches !== undefined && ctx.value !== "" && ctx.value === ctx.matches;
  const selection = React.useRef<[number, number] | null>(null);
  React.useLayoutEffect(() => {
    const input = ctx.fieldRef.current;
    if (selection.current && input && document.activeElement === input) {
      input.setSelectionRange(...selection.current);
    }
    selection.current = null;
  }, [ctx.fieldRef, ctx.shown]);

  const describedBy =
    [
      props["aria-describedby"],
      ctx.directRules ? ctx.rulesId : undefined,
      ctx.directStrength ? ctx.meterId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const status = [
    ctx.capsLockWarning && ctx.caps ? messages.capsLockOn : "",
    matched ? messages.passwordMatches : "",
  ]
    .filter(Boolean)
    .join(". ");

  const box = group
    ? groupedFieldClass(lookSize)
    : fieldClass({
        size: lookSize,
        variant: lookVariant,
        focusRing: ctx.focusRing,
        focusLine: ctx.focusLine,
        fullWidth: ctx.fullWidth,
      });

  const end =
    ctx.hoistActions &&
    (ctx.capsLockWarning || matched || ctx.hoisted.length > 0 || has(suffix)) ? (
      <span className={cn("flex items-center gap-(--ok-password-field-gap)", part.tokens)}>
        {has(suffix) ? <span>{suffix}</span> : null}
        <span
          className={cn(
            "pointer-events-auto flex items-center gap-(--ok-space-stack-xs)",
            END_ROOM,
          )}
        >
          {ctx.capsLockWarning && ctx.caps ? (
            <span aria-hidden="true" title={messages.capsLockOn} className={MARK}>
              <Icon icon={ArrowUpIcon} className="size-(--ok-password-field-icon)" />
            </span>
          ) : null}
          {matched ? (
            <span
              aria-hidden="true"
              title={messages.passwordMatches}
              className={cn(MARK, "text-success")}
            >
              <Icon icon={CheckIcon} className="size-(--ok-password-field-icon)" />
            </span>
          ) : null}
          {ctx.hoisted}
        </span>
      </span>
    ) : has(suffix) ? (
      suffix
    ) : undefined;

  const adorned = hasAffix(prefix) || hasAffix(end) || Boolean(end);
  const control = (
    <InputControl
      ref={composed}
      type={ctx.shown ? "text" : "password"}
      alwaysLeft
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      autoComplete={autoComplete ?? ctx.autoComplete}
      disabled={ctx.disabled}
      readOnly={ctx.readOnly}
      value={ctx.value}
      aria-invalid={props["aria-invalid"] ?? (invalid ? true : undefined)}
      aria-describedby={describedBy}
      data-variant={lookVariant}
      className={cn(!adorned && box, peeked && "text-transparent caret-foreground", className)}
      {...props}
      onChange={(event) => {
        onChange?.(event);
        ctx.setValue(event.currentTarget.value);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        ctx.setCaps(false);
        ctx.setTouched(true);
        if (ctx.trim && ctx.value !== ctx.value.trim()) ctx.write(ctx.value.trim());
        if (ctx.hideOnBlur) ctx.setShown(false);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (ctx.capsLockWarning) ctx.setCaps(event.getModifierState("CapsLock"));
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        if (ctx.capsLockWarning) ctx.setCaps(event.getModifierState("CapsLock"));
      }}
      onPaste={(event) => {
        onPaste?.(event);
        if (!ctx.allowPaste) event.preventDefault();
      }}
    />
  );

  const field = adorned ? (
    <AdornedFieldShell
      size={lookSize}
      variant={lookVariant}
      focusRing={ctx.focusRing}
      focusLine={ctx.focusLine}
      fullWidth={ctx.fullWidth}
      prefix={prefix}
      suffix={typeof end === "object" ? undefined : suffix}
      end={typeof end === "object" ? end : undefined}
      fieldRef={ctx.fieldRef}
      aria-label={typeof props["aria-label"] === "string" ? props["aria-label"] : undefined}
    >
      {control}
    </AdornedFieldShell>
  ) : (
    control
  );

  const peekBox =
    hasToggle && fraction > 0 ? (
      <div className={cn("relative inline-flex max-w-full", ctx.fullWidth ? "w-full" : "w-80")}>
        {field}
        {peeked && ctx.padding ? (
          <div
            aria-hidden="true"
            dir="ltr"
            style={{
              paddingInlineStart: ctx.padding.start,
              paddingInlineEnd: ctx.padding.end,
            }}
            className={cn(
              "ok-text pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre text-foreground",
              controlSize(step).text,
              INPUT_ZOOM[lookSize],
            )}
          >
            {"•".repeat(characters.length - tail) +
              characters.slice(characters.length - tail).join("")}
          </div>
        ) : null}
        <span role="status" className="sr-only">
          {status}
        </span>
      </div>
    ) : (
      <>
        {field}
        <span role="status" className="sr-only">
          {status}
        </span>
      </>
    );

  void selection;
  return peekBox;
}

/** The password input. Native attributes and `className` target this control. */
export const PasswordFieldInput = mark(function PasswordFieldInput(props: PasswordFieldInputProps) {
  return <PasswordFieldInputInner {...props} />;
}, "input");

function startPeek(ctx: PasswordFieldContextValue) {
  const input = ctx.fieldRef.current;
  if (!input || typeof getComputedStyle === "undefined") return;
  const style = getComputedStyle(input);
  ctx.setPadding({ start: style.paddingInlineStart, end: style.paddingInlineEnd });
  ctx.setPeeking(true);
}

/** Shows or hides the password. */
export const PasswordFieldToggle = mark(function PasswordFieldToggle({
  className,
  disabled,
  onClick,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: PasswordFieldToggleProps) {
  const ctx = usePasswordField("PasswordFieldToggle");
  const messages = useMessages();
  const step = fieldStep(ctx.size);
  const part = PART[step];
  const selection = React.useRef<[number, number] | null>(null);
  return (
    <span className={part.tokens}>
      <Button
        type="button"
        variant="ghost"
        size={part.button}
        aria-label={messages.showPassword}
        title={messages.showPassword}
        aria-pressed={ctx.shown}
        disabled={disabled ?? ctx.disabled}
        className={cn(BUTTON, className)}
        onPointerDown={(event) => {
          event.preventDefault();
          onPointerDown?.(event);
        }}
        onPointerEnter={(event) => {
          startPeek(ctx);
          onPointerEnter?.(event);
        }}
        onPointerLeave={(event) => {
          ctx.setPeeking(false);
          onPointerLeave?.(event);
        }}
        onFocus={(event) => {
          startPeek(ctx);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          ctx.setPeeking(false);
          onBlur?.(event);
        }}
        onClick={(event) => {
          const input = ctx.fieldRef.current;
          if (input && typeof document !== "undefined" && document.activeElement === input) {
            selection.current = [input.selectionStart ?? 0, input.selectionEnd ?? 0];
          }
          ctx.setShown((now) => !now);
          onClick?.(event as React.MouseEvent<HTMLButtonElement>);
        }}
        {...props}
      >
        <Icon icon={ctx.shown ? EyeOffIcon : EyeIcon} />
      </Button>
    </span>
  );
}, "action");

/** A meter of how strong the password is. Must be a direct child of `PasswordField`. */
export const PasswordFieldStrength = mark(function PasswordFieldStrength({
  className,
  ...props
}: PasswordFieldStrengthProps) {
  const ctx = usePasswordField("PasswordFieldStrength");
  if (!ctx.directStrength) {
    throw new Error("PasswordFieldStrength must be a direct child of PasswordField.");
  }
  const messages = useMessages();
  const level = strengthOf(ctx.value);
  return (
    <div className={cn("flex flex-col gap-1", className)} id={ctx.meterId} {...props}>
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
              "h-1 flex-1 rounded-full bg-(--ok-fill-2) transition-colors",
              segment <= level && LEVEL_COLOR[level],
            )}
          />
        ))}
      </div>
      <span aria-live="polite" className="min-h-4 text-xs text-muted-foreground">
        {level > 0 ? messages.strengthLevels[level - 1] : ""}
      </span>
    </div>
  );
}, "strength");

/** Rules the password is held to. Must be a direct child of `PasswordField`. */
export const PasswordFieldRules = mark(function PasswordFieldRules({
  className,
  rules,
  minLength = 8,
  ...props
}: PasswordFieldRulesProps) {
  const ctx = usePasswordField("PasswordFieldRules");
  if (!ctx.directRules) {
    throw new Error("PasswordFieldRules must be a direct child of PasswordField.");
  }
  const messages = useMessages();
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
  const results = rules.map((rule) => ({
    label: labelOf(rule),
    met: followsRule(rule, ctx.value, minLength),
  }));
  return (
    <ul
      id={ctx.rulesId}
      aria-label={messages.passwordRequirements}
      className={cn("m-0 flex list-none flex-col gap-1 p-0", className)}
      {...props}
    >
      {results.map((result) => (
        <li
          key={result.label}
          data-met={result.met ? "" : undefined}
          className={cn(
            "flex items-center gap-2 text-xs text-muted-foreground",
            result.met && "text-foreground",
            !result.met && ctx.touched && "text-destructive",
          )}
        >
          <Icon icon={result.met ? CheckIcon : CircleIcon} className="size-3.5 shrink-0" />
          <span>{result.label}</span>
          <span className="sr-only">{result.met ? messages.ruleMet : messages.ruleUnmet}</span>
        </li>
      ))}
    </ul>
  );
}, "rules");

/** Writes a strong random password and shows it. */
export const PasswordFieldGenerate = mark(function PasswordFieldGenerate({
  className,
  length,
  symbols,
  disabled,
  onClick,
  onPointerDown,
  ...props
}: PasswordFieldGenerateProps) {
  const ctx = usePasswordField("PasswordFieldGenerate");
  const messages = useMessages();
  const step = fieldStep(ctx.size);
  const part = PART[step];
  const inactive = Boolean((disabled ?? ctx.disabled) || ctx.readOnly);
  return (
    <span className={part.tokens}>
      <Button
        type="button"
        variant="ghost"
        size={part.button}
        aria-label={messages.generatePassword}
        title={messages.generatePassword}
        disabled={inactive}
        className={cn(BUTTON, className)}
        onPointerDown={(event) => {
          event.preventDefault();
          onPointerDown?.(event);
        }}
        onClick={(event) => {
          ctx.write(randomPassword({ length, symbols }));
          ctx.setShown(true);
          onClick?.(event as React.MouseEvent<HTMLButtonElement>);
        }}
        {...props}
      >
        <Icon icon={MagicWandIcon} />
      </Button>
    </span>
  );
}, "action");

/** Copies the password. */
export const PasswordFieldCopy = mark(function PasswordFieldCopy({
  className,
  disabled,
  onClick,
  onPointerDown,
  ...props
}: PasswordFieldCopyProps) {
  const ctx = usePasswordField("PasswordFieldCopy");
  const messages = useMessages();
  const [copied, setCopied] = React.useState(false);
  const step = fieldStep(ctx.size);
  const part = PART[step];
  return (
    <span className={part.tokens}>
      <Button
        type="button"
        variant="ghost"
        size={part.button}
        aria-label={copied ? messages.copiedPassword : messages.copyPassword}
        title={copied ? messages.copiedPassword : messages.copyPassword}
        disabled={disabled ?? (ctx.disabled || ctx.value === "")}
        className={cn(BUTTON, className)}
        onPointerDown={(event) => {
          event.preventDefault();
          onPointerDown?.(event);
        }}
        onClick={(event) => {
          void navigator.clipboard?.writeText(ctx.value).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
          onClick?.(event as React.MouseEvent<HTMLButtonElement>);
        }}
        {...props}
      >
        <Icon icon={copied ? CheckIcon : CopyIcon} />
      </Button>
    </span>
  );
}, "action");

PasswordField.expandKind = "password" satisfies ExpandingKind;

export type { PasswordRule, Strength };
