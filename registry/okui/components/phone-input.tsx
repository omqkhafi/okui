// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  ArrowDown01Icon,
  Call02Icon,
  Search01Icon,
  Tick02Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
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

import { Icon } from "@/components/okui/icon";
import { Input, type InputProps } from "@/components/okui/input";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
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
  /** What `value`, `onValueChange` and the form get: `national` (default) is the digits the person
   * typed, `e164` is the whole number with its calling code, `+966512345678`. */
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

// The line between the code and the number.
const DIVIDER = (
  <span
    aria-hidden
    className="ms-1.5 h-4 w-px shrink-0 bg-(--ok-edge) [--ok-edge:var(--border-strong,var(--border))]"
  />
);

const SEARCH_ROW =
  "flex h-10 shrink-0 items-center gap-2 border-b border-(--ok-edge) px-3 text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0";

// The button of the code sits inside the edge of the field with the same space on every side, and
// its corners are the corners of the field less that space, so the two curves share a center. Per
// size: the height and radius tokens of the field, and how far from its edge the start slot is.
const FIT: Record<
  NonNullable<InputProps["size"]>,
  { height: string; radius: string; start: number; end: number; gap: number }
> = {
  xs: { height: "--ok-control-xs", radius: "--ok-radius-control-xs", start: 8, end: 2, gap: 2 },
  sm: { height: "--ok-control-sm", radius: "--ok-radius-control-sm", start: 10, end: 4, gap: 3 },
  default: { height: "--ok-control-md", radius: "--ok-radius-control", start: 10, end: 4, gap: 3 },
  lg: { height: "--ok-control-lg", radius: "--ok-radius-control-lg", start: 10, end: 6, gap: 3 },
  xl: { height: "--ok-control-xl", radius: "--ok-radius-control-xl", start: 12, end: 6, gap: 3 },
  "2xl": {
    height: "--ok-control-2xl",
    radius: "--ok-radius-control-2xl",
    start: 14,
    end: 8,
    gap: 3,
  },
};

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
  const messages = useMessages();
  const locale = useLocale();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const fit = FIT[size ?? "default"];
  // 1px is the edge of the field.
  const inset = 1 + fit.gap;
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
    <bdi dir="ltr" className="tabular-nums">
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
    <span className="inline-flex items-center">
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
          style={{
            height: `calc(var(${fit.height}) - ${2 * inset}px)`,
            marginInlineStart: `${inset - fit.start}px`,
            borderRadius: `max(2px, calc(var(${fit.radius}) - ${inset}px))`,
          }}
          className="ok-press ok-focus-ring ok-hover pointer-events-auto inline-flex items-center gap-1 px-1.5 text-foreground disabled:pointer-events-none"
        >
          {code}
          <Icon icon={ArrowDown01Icon} className="size-3.5 text-muted-foreground" />
        </SelectTrigger>
        <SelectContent
          dir={dir}
          anchor={anchor}
          sideOffset={6}
          align="start"
          className="ok-popup ok-text pointer-events-auto m-0 flex max-h-(--available-height) w-(--anchor-width) min-w-64 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-(--ok-radius-surface) border border-(--ok-edge) bg-popover p-0 text-popover-foreground shadow-md whitespace-normal [--ok-edge:var(--border-strong,var(--border))]"
        >
          <div className={SEARCH_ROW}>
            <Icon icon={Search01Icon} />
            <SelectInput
              aria-label={messages.searchCountries}
              placeholder={messages.searchCountries}
              className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <SelectEmpty className="px-3 py-6 text-center text-sm text-muted-foreground empty:hidden">
            {messages.noCountries}
          </SelectEmpty>
          <SelectList className="min-h-0 overflow-y-auto overscroll-contain p-1">
            {groups.sections.map((section) => {
              const items = section.countries.map((one) => (
                <SelectItem
                  key={one.code}
                  value={one.code}
                  label={nameOf(one)}
                  className="relative flex min-h-8 cursor-default items-center gap-2 rounded-(--ok-radius-control-sm) px-2.5 py-1.5 text-sm select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium"
                >
                  <bdi
                    dir="ltr"
                    className="w-14 shrink-0 text-start whitespace-nowrap tabular-nums text-muted-foreground"
                  >
                    +{one.dial}
                  </bdi>
                  <span className="min-w-0 flex-1 truncate">{nameOf(one)}</span>
                  <SelectItemIndicator className="inline-flex shrink-0 [&_svg]:size-4">
                    <Icon icon={Tick02Icon} />
                  </SelectItemIndicator>
                </SelectItem>
              ));
              return section.label ? (
                <SelectGroup key={section.label}>
                  <SelectGroupLabel className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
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
 * `valueFormat="e164"`.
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
  valueFormat = "national",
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
  const fit = FIT[props.size ?? "default"];
  // 1px is the edge of the field.
  const edgeGap = 1 + fit.gap;
  const buttons =
    whole && actions.length > 0 ? (
      <span
        className="pointer-events-auto flex items-center gap-0.5"
        // The suffix keeps 6px clear of the clear button; here nothing follows, so the buttons take
        // that back and sit the same space from the edge as the code button does at the start.
        style={{ marginInlineEnd: `${edgeGap - fit.end - 6}px` }}
      >
        {actions.map((action) => (
          <a
            key={action}
            href={action === "tel" ? telHref(country, digits) : whatsappHref(country, digits)}
            {...(action === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : null)}
            aria-label={action === "tel" ? messages.callNumber : messages.whatsappChat}
            style={{
              width: `calc(var(${fit.height}) - ${2 * edgeGap}px)`,
              height: `calc(var(${fit.height}) - ${2 * edgeGap}px)`,
              borderRadius: `max(2px, calc(var(${fit.radius}) - ${edgeGap}px))`,
            }}
            className="ok-press ok-focus-ring ok-hover inline-flex shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon icon={action === "tel" ? Call02Icon : WhatsappIcon} className="size-4" />
          </a>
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
      <span className="contents" style={{ "--ok-start-guess": guess } as React.CSSProperties}>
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
        />
      </span>
      {name ? <input type="hidden" name={name} value={outgoing} disabled={disabled} /> : null}
    </>
  );
}

export { PhoneInput };
