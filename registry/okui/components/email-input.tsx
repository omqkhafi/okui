// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@ui-sdk/react/autocomplete";
import * as React from "react";

import type { ExpandingKind } from "@/components/okui/input-expand";
import { useInputGroup } from "@/components/okui/input-context";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { useFeedback } from "@/lib/okui/feedback";
import { CloseIcon } from "@/lib/okui/icons/close";
import {
  fieldClass,
  groupedFieldClass,
  INPUT_STEP,
  INPUT_TOKENS,
  INPUT_ZOOM,
  SUGGEST_POPUP,
  suggestItem,
  type InputAdornmentProps,
  type NativeTextFieldProps,
} from "@/lib/okui/input-core";
import { controlSize } from "@/lib/okui/control";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

/** The providers an email field suggests after `@`, the most common first. */
export const EMAIL_DOMAINS = [
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "yahoo.com",
  "icloud.com",
  "proton.me",
] as const;

const cleanDomain = (domain: string) => domain.trim().replace(/^@/, "").toLowerCase();

/**
 * The providers an email field offers: `add` first, then `base` (the common ones by default),
 * with `exclude` taken out and each provider once.
 */
export function resolveEmailDomains(
  base: readonly string[] = EMAIL_DOMAINS,
  add: readonly string[] = [],
  exclude: readonly string[] = [],
): string[] {
  const out = new Set([...add, ...base].map(cleanDomain));
  for (const domain of exclude) out.delete(cleanDomain(domain));
  out.delete("");
  return [...out];
}

function emailSuggestions(text: string, domains: readonly string[]) {
  const at = text.indexOf("@");
  const name = at < 0 ? text : text.slice(0, at);
  if (!name || /\s/.test(name)) return [];
  const typed = at < 0 ? "" : text.slice(at + 1).toLowerCase();
  return domains.flatMap((domain) =>
    domain.startsWith(typed) && `${name}@${domain}` !== text ? [`${name}@${domain}`] : [],
  );
}

const cleanSuffix = (suffix?: string) => {
  const own = suffix?.trim().replace(/^@/, "");
  return own ? `@${own}` : undefined;
};

const typedPart = (address: string, suffix?: string) =>
  suffix && address.endsWith(suffix) && !address.slice(0, -suffix.length).includes("@")
    ? address.slice(0, -suffix.length)
    : address;

const wholeAddress = (typed: string, suffix?: string) =>
  suffix && typed && !typed.includes("@") ? typed + suffix : typed;

/** Props of a dedicated email field. */
export type EmailInputProps = NativeTextFieldProps &
  Pick<InputAdornmentProps, "clearable" | "icon" | "loading"> & {
    /** Provider domains suggested after `@`. Defaults to `EMAIL_DOMAINS`; pass `[]` to disable. */
    domains?: readonly string[];
    /** Extra domains prepended to the resolved domain list. */
    addDomains?: readonly string[];
    /** Domains removed from the resolved domain list. */
    excludeDomains?: readonly string[];
    /** Semantic fixed domain ending (`"@company.sa"` or `"company.sa"`) displayed inline and appended to the full email value. */
    suffix?: string;
  };

/**
 * An email field: type a name and the providers are offered below it. A semantic `suffix` is a
 * fixed ending shown after the local part and appended to the value.
 */
export function EmailInput(all: EmailInputProps) {
  const {
    className,
    size = "default",
    variant: ownVariant,
    focusRing: ownRing,
    focusLine = false,
    fullWidth = false,
    domains: base = EMAIL_DOMAINS,
    addDomains,
    excludeDomains,
    suffix: given,
    clearable = false,
    icon,
    loading,
    value,
    defaultValue = "",
    onValueChange,
    name,
    disabled,
    readOnly,
    required,
    ref,
    ...props
  } = all;
  const group = useInputGroup();
  const messages = useMessages();
  const emit = useFeedback();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const lookSize = group?.size ?? size;
  const lookVariant = group?.variant ?? variant;

  const domains = resolveEmailDomains(base, addDomains, excludeDomains);
  const suffix = cleanSuffix(given);
  const [own, setOwn] = React.useState(defaultValue);
  const address = value ?? own;
  const text = typedPart(address, suffix);
  const key = domains.join(" ");
  const items = React.useMemo(
    () =>
      domains.length === 0
        ? []
        : suffix && !text.includes("@")
          ? []
          : emailSuggestions(text, domains),
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [text, key, suffix, domains.length],
  );
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  const hint = React.useId();
  const showSuffix = Boolean(suffix) && text !== "" && !text.includes("@");
  const shownIcon = icon === false ? null : (icon ?? null);
  const holds = shownIcon !== null || loading === true || loading !== undefined;
  const edge = lookVariant === "bare" && !focusRing ? "0px" : "var(--ok-input-px)";
  const padStart =
    shownIcon !== null || loading
      ? "calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))"
      : holds
        ? edge
        : edge;
  const padEnd = clearable
    ? "calc(var(--ok-chip-room) + var(--ok-input-clear) + var(--ok-input-gap))"
    : edge;
  const box = group
    ? groupedFieldClass(lookSize)
    : fieldClass({
        size: lookSize,
        variant: lookVariant,
        focusRing,
        focusLine,
        fullWidth: group ? false : fullWidth,
      });
  const assign = (next: string) => {
    const whole = wholeAddress(next, suffix);
    setOwn(whole);
    onValueChange?.(whole);
  };
  const suggest = domains.length > 0;
  const fieldClassName = cn(
    box,
    (shownIcon !== null || loading !== undefined) && "ps-(--ok-input-ps)",
    clearable && "pe-(--ok-input-pe)",
    className,
  );
  const describedBy = suffix
    ? [props["aria-describedby"], hint].filter(Boolean).join(" ")
    : props["aria-describedby"];
  const field = suggest ? (
    <AutocompleteInput
      ref={composed}
      type={suffix ? "text" : "email"}
      dir="ltr"
      data-ok-ltr={suffix ? undefined : ""}
      inputMode="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      aria-busy={loading || undefined}
      className={fieldClassName}
      {...props}
      data-variant={lookVariant}
      aria-describedby={describedBy}
    />
  ) : (
    <input
      ref={composed}
      type={suffix ? "text" : "email"}
      dir="ltr"
      data-ok-ltr={suffix ? undefined : ""}
      inputMode="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      aria-busy={loading || undefined}
      className={fieldClassName}
      name={suffix ? undefined : name}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      {...props}
      data-variant={lookVariant}
      value={text}
      onChange={(event) => {
        props.onChange?.(event);
        assign(event.currentTarget.value);
      }}
      aria-describedby={describedBy}
    />
  );
  const wrap = suffix || shownIcon !== null || loading !== undefined || clearable;
  const clearClass =
    "ok-press ok-focus-ring ok-hover relative inline-flex size-(--ok-input-clear) shrink-0 items-center justify-center rounded-inner text-muted-foreground transition-colors hover:text-foreground";
  const tree = wrap ? (
    <div
      data-slot={group ? "input-wrap" : undefined}
      style={
        {
          "--ok-input-ps": padStart,
          "--ok-input-pe": padEnd,
        } as React.CSSProperties
      }
      className={cn(
        "relative inline-flex max-w-full [--ok-radius-outer:var(--ok-radius-control)] [--ok-inset:var(--ok-chip-room)]",
        INPUT_TOKENS[lookSize],
        fullWidth && !group && "w-full",
        group && "h-full min-w-0 flex-1",
      )}
    >
      {field}
      {showSuffix && suffix ? (
        <div
          aria-hidden="true"
          dir="ltr"
          style={{ paddingInlineStart: padStart, paddingInlineEnd: padEnd }}
          className={cn(
            "ok-text pointer-events-none absolute inset-0 flex items-center overflow-hidden",
            controlSize(INPUT_STEP[lookSize]).height,
            controlSize(INPUT_STEP[lookSize]).text,
            INPUT_ZOOM[lookSize],
          )}
        >
          <span className="invisible whitespace-pre">{text}</span>
          <span className="whitespace-pre text-muted-foreground">{suffix}</span>
        </div>
      ) : null}
      {suffix ? (
        <span id={hint} className="sr-only">
          {suffix}
        </span>
      ) : null}
      {suffix && name ? (
        <input type="hidden" name={name} value={address} disabled={disabled} />
      ) : null}
      {shownIcon !== null || loading ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 start-(--ok-input-px) flex items-center text-muted-foreground [&_svg]:size-full"
        >
          <span className="flex size-(--ok-input-icon) items-center justify-center">
            {loading ? (
              <Loader
                aria-hidden
                size="sm"
                className="size-full [--ok-loader-size:var(--ok-input-icon)]"
              />
            ) : (
              shownIcon
            )}
          </span>
        </span>
      ) : null}
      {clearable ? (
        <span className="absolute inset-y-0 end-(--ok-chip-room) flex items-center">
          {suggest ? (
            <AutocompleteClear
              aria-label={messages.clear}
              className={clearClass}
              onPointerDown={(event) => {
                if (!event.defaultPrevented && event.button === 0)
                  emit("press", { source: "pointer" });
              }}
            >
              <Icon icon={CloseIcon} className="size-3.5" />
            </AutocompleteClear>
          ) : (
            <button
              type="button"
              aria-label={messages.clear}
              className={clearClass}
              disabled={disabled || readOnly || text === ""}
              onPointerDown={(event) => {
                if (!event.defaultPrevented && event.button === 0)
                  emit("press", { source: "pointer" });
              }}
              onClick={() => assign("")}
            >
              <Icon icon={CloseIcon} className="size-3.5" />
            </button>
          )}
        </span>
      ) : null}
    </div>
  ) : (
    field
  );
  if (!suggest) return tree;
  return (
    <Autocomplete
      value={text}
      onValueChange={assign}
      items={items}
      filter={false}
      name={suffix ? undefined : name}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      {tree}
      {items.length > 0 && (
        <AutocompleteContent sideOffset={4} className={SUGGEST_POPUP}>
          <AutocompleteList aria-label={messages.emailSuggestions}>
            {items.map((item) => (
              <AutocompleteItem
                key={item}
                value={item}
                dir="ltr"
                data-ok-ltr=""
                className={suggestItem({
                  size: lookSize,
                  variant: lookVariant,
                  focusRing,
                  focusLine,
                  fullWidth,
                })}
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

EmailInput.expandKind = "email" satisfies ExpandingKind;
