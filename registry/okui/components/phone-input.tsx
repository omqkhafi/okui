// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemIndicator,
  SelectList,
  SelectTrigger,
  type ListData,
} from "@ui-sdk/react/select";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input, type InputProps } from "@/components/okui/input";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { controlBelow, controlSize, fieldStep, type ControlSize } from "@/lib/okui/control";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { MessageIcon } from "@/lib/okui/icons/message";
import { PhoneIcon } from "@/lib/okui/icons/phone";
import { SearchIcon } from "@/lib/okui/icons/search";
import { CONTROL_FOCUS } from "@/lib/okui/look-maps";
import { COUNTRIES, countryName, countryOf, type Country } from "@/lib/okui/countries";
import {
  caretAfter,
  digitsOf,
  formatNational,
  phoneProblem,
  readNumber,
  telHref,
  toE164,
  whatsappHref,
} from "@/lib/okui/phone";
import { cn } from "@/lib/utils";

/** What a phone field reports with its value. */
type PhoneNumber = {
  /** The ISO code of the country: `SA`. */
  country: string;
  /** The calling code with its plus: `+966`. */
  dialCode: string;
  /** The digits of the number without the calling code, trunk prefix or spaces: `512345678`. */
  national: string;
  /** The whole number: `+966512345678`. Empty when nothing is typed. */
  e164: string;
  /** Whether the digits are a whole number for the country. */
  valid: boolean;
};

type PhoneAction = "tel" | "whatsapp";

type PhoneInputProps = Omit<
  InputProps,
  | "type"
  | "prefix"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "name"
  | "openable"
  | "protocol"
  | "protocols"
  | "openProtocols"
  | "normalize"
  | "characters"
  | "symbols"
  | "script"
  | "numerals"
  | "onSearch"
  | "debounce"
  | "domains"
  | "addDomains"
  | "excludeDomains"
> & {
  /** The number. Which form it is in is `valueFormat`: the national digits, or the whole number
   * with its calling code. A number with a `+` or `00` in front is read for its own country. */
  value?: string;
  defaultValue?: string;
  /** Called with the number, in the form `valueFormat` says, and everything known about it. */
  onValueChange?: (value: string, phone: PhoneNumber) => void;
  /** The ISO code of the country when you choose it, like `"SA"`. */
  country?: string;
  /** The country before the person chooses: the first of `preferredCountries`, else `"SA"`. */
  defaultCountry?: string;
  onCountryChange?: (country: string) => void;
  /** The countries the person may choose from, by ISO code. Every country, if it is left out. One
   * country is fixed: its code shows, and there is no list. */
  countries?: readonly string[];
  /** Countries left out of the list. */
  excludeCountries?: readonly string[];
  /** Countries shown first, in their own group, in this order. */
  preferredCountries?: readonly string[];
  /** How the digits are grouped as they are typed: `#` is a digit, the rest is written as it is.
   * Left out, it is the grouping of the country if it has one; `false` writes the digits as they
   * are. */
  format?: string | false;
  /** The value comes with the calling code of the country, `+966512345678`, which is what a
   * server or a messaging service needs. Without it the value is the digits the person typed. It
   * is the short way to say `valueFormat="e164"`; `valueFormat`, when set, decides. */
  withCountryCode?: boolean;
  /** What `value`, `onValueChange` and the form get: `national` is the digits the person typed,
   * `e164` is the whole number with its calling code. It is `national` unless `withCountryCode`
   * is set, and it wins over `withCountryCode` when both are. */
  valueFormat?: "national" | "e164";
  /** Buttons at the end that dial the number or open a WhatsApp chat with it, once it is whole.
   * `true` is `"tel"`; a list shows both. Off by default. */
  openable?: boolean | PhoneAction | readonly PhoneAction[];
  /** The name the form sends the number under, in the form `valueFormat` says. */
  name?: string;
};

export type { PhoneAction, PhoneInputProps, PhoneNumber };

// The list of every country, once: the order of the code is replaced by the order of the name in
// the language of the page, which takes the browser and so is made when it is needed.
function useCountries(
  countries: readonly string[] | undefined,
  exclude: readonly string[] | undefined,
): readonly Country[] {
  const allowed = countries?.join();
  const left = exclude?.join();
  return React.useMemo(() => {
    const out = new Set((left ?? "").split(",").map((code) => code.toUpperCase()));
    const base = allowed
      ? allowed.split(",").map(countryOf)
      : (COUNTRIES as readonly (Country | undefined)[]);
    const list = [...new Set(base)].filter(
      (country): country is Country => country !== undefined && !out.has(country.code),
    );
    return list.length > 0 ? list : COUNTRIES;
  }, [allowed, left]);
}

// The country button and the buttons at the end are two control sizes below the field (a `md` field
// of 32px holds an `xs` part of 24px), held at `xs`. Component tokens (rule 13), set on the parts of
// each edge and written in full so Tailwind finds each class:
//   --ok-phone-input-field   the height of the field, its control size
//   --ok-phone-input-part    the height of the country button and the side of an action button
const PART: Record<
  ControlSize,
  { tokens: string; button: "icon-xs" | "icon-sm" | "icon" | "icon-lg" }
> = {
  xs: {
    tokens:
      "[--ok-phone-input-field:var(--ok-control-xs)] [--ok-phone-input-px:var(--ok-control-xs-px)] [--ok-phone-input-gap:var(--ok-control-xs-gap)] [--ok-phone-input-part:var(--ok-control-xs)]",
    button: "icon-xs",
  },
  sm: {
    tokens:
      "[--ok-phone-input-field:var(--ok-control-sm)] [--ok-phone-input-px:var(--ok-control-sm-px)] [--ok-phone-input-gap:var(--ok-control-sm-gap)] [--ok-phone-input-part:var(--ok-control-xs)]",
    button: "icon-xs",
  },
  md: {
    tokens:
      "[--ok-phone-input-field:var(--ok-control-md)] [--ok-phone-input-px:var(--ok-control-md-px)] [--ok-phone-input-gap:var(--ok-control-md-gap)] [--ok-phone-input-part:var(--ok-control-xs)]",
    button: "icon-xs",
  },
  lg: {
    tokens:
      "[--ok-phone-input-field:var(--ok-control-lg)] [--ok-phone-input-px:var(--ok-control-lg-px)] [--ok-phone-input-gap:var(--ok-control-lg-gap)] [--ok-phone-input-part:var(--ok-control-sm)]",
    button: "icon-sm",
  },
  xl: {
    tokens:
      "[--ok-phone-input-field:var(--ok-control-xl)] [--ok-phone-input-px:var(--ok-control-xl-px)] [--ok-phone-input-gap:var(--ok-control-xl-gap)] [--ok-phone-input-part:var(--ok-control-md)]",
    button: "icon",
  },
  "2xl": {
    tokens:
      "[--ok-phone-input-field:var(--ok-control-2xl)] [--ok-phone-input-px:var(--ok-control-2xl-px)] [--ok-phone-input-gap:var(--ok-control-2xl-gap)] [--ok-phone-input-part:var(--ok-control-lg)]",
    button: "icon-lg",
  },
};

// A part sits the same room from the edge of the field as from its top and bottom: half of what the
// field has over the part. The field keeps its own padding (start) or its gap and the suffix's (end)
// before it, so that much is taken back.
const START_ROOM =
  "ms-[calc((var(--ok-phone-input-field)-var(--ok-phone-input-part))/2-var(--ok-phone-input-px))]";
const END_ROOM =
  "me-[calc((var(--ok-phone-input-field)-var(--ok-phone-input-part))/2-var(--ok-phone-input-gap)*2)]";

// The line between the code and the number.
const DIVIDER = <span aria-hidden className="ms-1.5 h-4 w-px shrink-0 bg-border" />;

// The country button is a quiet button: ink only, a wash under the pointer, deeper while pressed. Its
// height, padding, text and icon are those of its control size.
const TRIGGER = [
  "ok-press ok-hover ok-text pointer-events-auto inline-flex shrink-0 items-center whitespace-nowrap",
  "rounded-(--ok-radius-control) text-foreground outline-transparent",
  "[--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]",
  "disabled:pointer-events-none data-disabled:opacity-50 forced-colors:border",
  CONTROL_FOCUS.soft,
].join(" ");

// The list is the overlay level: the float surface, the larger shadow and the hairline of an overlay
// (clear in light, a faint edge in dark), and a real edge under more contrast. What is set into it
// rounds by what is left of its corner (layer rule 8).
const LIST =
  "ok-popup ok-text ok-edge-contrast pointer-events-auto m-0 flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-64 flex-col overflow-hidden rounded-(--ok-radius-surface) border border-(--ok-edge-overlay) bg-(--ok-surface-float) p-0 text-popover-foreground shadow-lg whitespace-normal";

// The search row of the list is a control of its own size, and sits on the list with a divider.
const SEARCH_ROW = [
  "flex shrink-0 items-center border-b border-border text-muted-foreground",
  controlSize("xl").height,
  controlSize("xl").px,
  controlSize("xl").gap,
  controlSize("xl").icon,
].join(" ");

const ROW =
  "relative flex min-h-(--ok-row-md) cursor-default items-center gap-(--ok-control-md-gap) rounded-inner px-2.5 py-1.5 text-start select-none data-highlighted:bg-(--ok-fill-2) data-highlighted:text-foreground data-selected:font-medium";

function CountryPicker({
  country,
  list,
  preferred,
  onSelect,
  disabled,
  fixed,
  size = "default",
}: {
  country: Country;
  list: readonly Country[];
  preferred: readonly string[] | undefined;
  onSelect: (code: string) => void;
  disabled?: boolean;
  fixed: boolean;
  size?: InputProps["size"];
}) {
  const step = fieldStep(size);
  const part = PART[step];
  const below = controlSize(controlBelow(step));
  const messages = useMessages();
  const locale = useLocale();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const named = React.useMemo(() => {
    const names = new Map<string, string>();
    for (const one of list) names.set(one.code, countryName(one.code, locale));
    return names;
  }, [list, locale]);
  const nameOf = (one: Country) => named.get(one.code) ?? one.code;

  const groups = React.useMemo(() => {
    const first = (preferred ?? [])
      .map((code) => list.find((one) => one.code === code.toUpperCase()))
      .filter((one): one is Country => one !== undefined);
    const firstCodes = new Set(first.map((one) => one.code));
    const rest = list
      .filter((one) => !firstCodes.has(one.code))
      .sort((a, b) => (named.get(a.code) ?? "").localeCompare(named.get(b.code) ?? "", locale));
    const other = locale === "ar" ? "en" : "ar";
    const entry = (one: Country) => ({
      value: one.code,
      label: named.get(one.code) ?? one.code,
      // What searching also finds: the code with and without its plus, the ISO code, and the name
      // in the other language.
      keywords: [`+${one.dial}`, one.dial, one.code, countryName(one.code, other)],
    });
    const sections =
      first.length > 0
        ? [
            { label: messages.commonCountries, countries: first },
            { label: messages.otherCountries, countries: rest },
          ]
        : [{ label: "", countries: rest }];
    const items: ListData =
      first.length > 0
        ? sections.map((section) => ({
            type: "group" as const,
            label: section.label,
            items: section.countries.map(entry),
          }))
        : rest.map(entry);
    return { sections, items };
  }, [list, preferred, named, locale, messages.commonCountries, messages.otherCountries]);

  const code = (
    <bdi dir="ltr" className="ok-figures tabular-nums">
      +{country.dial}
    </bdi>
  );
  if (fixed) {
    return (
      <span data-slot="phone-code" className="inline-flex items-center text-foreground">
        {code}
        {DIVIDER}
      </span>
    );
  }
  const dir = locale === "ar" ? "rtl" : "ltr";
  // The list lines up with the field, not with the code button inside it: the same edges and the
  // same width, so the two read as one.
  const anchor = {
    getBoundingClientRect: () =>
      (trigger.current?.closest("[data-slot=input-group]") ??
        trigger.current)!.getBoundingClientRect(),
  };
  return (
    <span className={cn("flex items-center", part.tokens)}>
      <Select
        virtualFocus
        value={country.code}
        onValueChange={(next) => next && onSelect(next)}
        items={groups.items}
      >
        <SelectTrigger
          ref={trigger}
          disabled={disabled}
          aria-label={`${messages.countryCode}: ${nameOf(country)} +${country.dial}`}
          data-slot="phone-country"
          className={cn(
            TRIGGER,
            below.height,
            below.px,
            below.gap,
            below.text,
            below.icon,
            START_ROOM,
            "ok-figures",
          )}
        >
          {code}
          <Icon icon={ChevronDownIcon} className="text-muted-foreground" />
        </SelectTrigger>
        <SelectContent dir={dir} anchor={anchor} sideOffset={6} align="start" className={LIST}>
          <div className={SEARCH_ROW}>
            <Icon icon={SearchIcon} />
            <SelectInput
              aria-label={messages.searchCountries}
              placeholder={messages.searchCountries}
              className={cn(
                "h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-foreground outline-none placeholder:text-muted-foreground",
                controlSize("xl").text,
              )}
            />
          </div>
          <SelectEmpty className="px-3 py-6 text-center text-muted-foreground empty:hidden">
            {messages.noCountries}
          </SelectEmpty>
          <SelectList className="min-h-0 overflow-y-auto overscroll-contain p-(--ok-space-stack-xs) [--ok-inset:var(--ok-space-stack-xs)] [--ok-radius-outer:var(--ok-radius-surface)]">
            {groups.sections.map((section) => {
              const items = section.countries.map((one) => (
                <SelectItem
                  key={one.code}
                  value={one.code}
                  label={nameOf(one)}
                  className={cn(ROW, controlSize("md").text)}
                >
                  <bdi
                    dir="ltr"
                    className="w-14 shrink-0 text-start whitespace-nowrap ok-figures tabular-nums text-muted-foreground"
                  >
                    +{one.dial}
                  </bdi>
                  <span className="min-w-0 flex-1 truncate">{nameOf(one)}</span>
                  <SelectItemIndicator className="inline-flex shrink-0 [&_svg]:size-(--ok-control-md-icon)">
                    <Icon icon={CheckIcon} />
                  </SelectItemIndicator>
                </SelectItem>
              ));
              return section.label ? (
                <SelectGroup key={section.label}>
                  <SelectGroupLabel
                    className={cn(
                      "px-2.5 py-1.5 font-medium text-muted-foreground",
                      controlSize("xs").text,
                    )}
                  >
                    {section.label}
                  </SelectGroupLabel>
                  {items}
                </SelectGroup>
              ) : (
                items
              );
            })}
          </SelectList>
        </SelectContent>
      </Select>
      {DIVIDER}
    </span>
  );
}

const actionsOf = (openable: PhoneInputProps["openable"]): readonly PhoneAction[] =>
  openable === true ? ["tel"] : typeof openable === "string" ? [openable] : openable || [];

/**
 * A telephone field with a country. The calling code is at the start, and with more than one
 * country it opens a list to search; what is typed is the national number, written in groups as it
 * goes. A number pasted with its `+966` or `00966` is read for its country, and a `0` in front of a
 * national number is dropped. The value is the national digits, or the whole number with
 * `withCountryCode`.
 */
function PhoneInput({
  value,
  defaultValue,
  onValueChange,
  country: countryProp,
  defaultCountry,
  onCountryChange,
  countries,
  excludeCountries,
  preferredCountries,
  format,
  withCountryCode = false,
  valueFormat: ownValueFormat,
  openable,
  name,
  suffix,
  disabled,
  onChange,
  onBlur,
  ref,
  ...props
}: PhoneInputProps) {
  const messages = useMessages();
  const part = PART[fieldStep(props.size)];
  const list = useCountries(countries, excludeCountries);
  const pick = React.useCallback(
    (code: string | undefined) => list.find((one) => one.code === code?.toUpperCase()) ?? list[0]!,
    [list],
  );
  const field = React.useRef<HTMLInputElement>(null);
  const composed = useComposedRefs(ref, field);

  const [initial] = React.useState(() => {
    const start = pick(countryProp ?? defaultCountry ?? preferredCountries?.[0] ?? "SA");
    return readNumber(String(value ?? defaultValue ?? ""), start, list);
  });
  const [ownCountry, setOwnCountry] = React.useState(initial.country);
  const [ownDigits, setOwnDigits] = React.useState(initial.digits);
  const [pending, setPending] = React.useState(initial.pending);
  const [invalid, setInvalid] = React.useState(false);

  const base = countryProp ? pick(countryProp) : ownCountry;
  const parsed = value === undefined ? null : readNumber(String(value), base, list);
  const country = countryProp ? base : (parsed?.country ?? base);
  const digits = parsed ? parsed.digits : ownDigits;
  const template = format === false ? undefined : (format ?? country.format);
  const shown = pending || formatNational(digits, template);
  const problem = phoneProblem(country, digits, pending);
  const whole = digits !== "" && problem === null;
  const valueFormat = ownValueFormat ?? (withCountryCode ? "e164" : "national");
  const outgoing = valueFormat === "e164" ? toE164(country, digits) : digits;

  const report = (next: Country, nextDigits: string) => {
    const form = valueFormat === "e164" ? toE164(next, nextDigits) : nextDigits;
    onValueChange?.(form, {
      country: next.code,
      dialCode: `+${next.dial}`,
      national: nextDigits,
      e164: toE164(next, nextDigits),
      valid: phoneProblem(next, nextDigits) === null && nextDigits !== "",
    });
  };
  const check = (
    input: HTMLInputElement,
    next: Country,
    nextDigits: string,
    nextPending: string,
  ) => {
    const found = phoneProblem(next, nextDigits, nextPending) !== null;
    setInvalid(found);
    input.setCustomValidity(found ? messages.invalidPhone : "");
  };

  // The caret stays with the digit it was after, whatever the groups put in front of it.
  const caret = React.useRef<number | null>(null);
  React.useLayoutEffect(() => {
    const input = field.current;
    if (caret.current !== null && input && document.activeElement === input) {
      input.setSelectionRange(caret.current, caret.current);
    }
    caret.current = null;
  });

  const change = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    const input = event.currentTarget;
    const text = input.value;
    const read = readNumber(text, country, list);
    const next = read.country;
    const nextShown =
      read.pending ||
      formatNational(read.digits, format === false ? undefined : (format ?? next.format));
    const position = input.selectionStart ?? text.length;
    const before = Math.max(0, digitsOf(text.slice(0, position)).length - read.lead);
    caret.current =
      position >= text.length || read.pending
        ? nextShown.length
        : caretAfter(nextShown, Math.min(before, read.digits.length));
    setPending(read.pending);
    setOwnDigits(read.digits);
    if (next !== country) {
      setOwnCountry(next);
      onCountryChange?.(next.code);
    }
    report(next, read.digits);
    if (invalid) check(input, next, read.digits, read.pending);
  };

  const choose = (code: string) => {
    const next = pick(code);
    const kept = digits.slice(0, next.lengths[1]);
    setOwnCountry(next);
    setOwnDigits(kept);
    onCountryChange?.(next.code);
    report(next, kept);
    const input = field.current;
    if (input) {
      if (invalid) check(input, next, kept, pending);
      input.focus();
    }
  };

  const actions = actionsOf(openable);
  const buttons =
    whole && actions.length > 0 ? (
      <span
        // Nothing follows them, so they sit the same space from the edge as the code button does.
        className={cn(
          "pointer-events-auto flex items-center gap-(--ok-space-stack-xs)",
          part.tokens,
          END_ROOM,
        )}
      >
        {actions.map((action) => (
          <Button
            key={action}
            variant="ghost"
            size={part.button}
            render={
              <a
                href={action === "tel" ? telHref(country, digits) : whatsappHref(country, digits)}
                {...(action === "whatsapp"
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : null)}
              />
            }
            aria-label={action === "tel" ? messages.callNumber : messages.whatsappChat}
            className="text-muted-foreground hover:text-foreground"
          >
            <Icon icon={action === "tel" ? PhoneIcon : MessageIcon} />
          </Button>
        ))}
      </span>
    ) : null;
  const end =
    suffix !== undefined && suffix !== null && suffix !== false ? (
      <>
        {suffix}
        {buttons}
      </>
    ) : (
      (buttons ?? undefined)
    );

  // Before the code button is measured, the room for it is its width as close as it can be said: the
  // digits of the code, the plus, and the chevron and padding around them.
  const guess = `calc(${country.dial.length + 1}ch + 2.7rem)`;
  return (
    <>
      <span className="contents" style={{ "--ok-input-start-guess": guess } as React.CSSProperties}>
        <Input
          ref={composed}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          numerals={false}
          disabled={disabled}
          value={shown}
          onChange={change}
          onBlur={(event) => {
            onBlur?.(event);
            check(event.currentTarget, country, digits, pending);
          }}
          aria-invalid={props["aria-invalid"] ?? (invalid ? true : undefined)}
          prefix={
            <CountryPicker
              country={country}
              list={list}
              preferred={preferredCountries}
              onSelect={choose}
              disabled={disabled}
              fixed={list.length === 1}
              size={props.size}
            />
          }
          suffix={end}
          {...props}
          className={cn("ok-figures", props.className)}
        />
      </span>
      {name ? <input type="hidden" name={name} value={outgoing} disabled={disabled} /> : null}
    </>
  );
}

export { PhoneInput };
