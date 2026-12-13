// SPDX-License-Identifier: Apache-2.0
"use client";

import { useId, useState, type ReactNode } from "react";

import { Button } from "@/components/okui/button";
import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/okui/popover";
import { Segmented } from "@/components/okui/segmented";
import { Toggle } from "@/components/okui/toggle";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
} from "@/components/okui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import type { IconData } from "@/lib/okui/icon-render";
import { CloseIcon } from "@/lib/okui/icons/close";
import { ColorWheelIcon } from "@/lib/okui/icons/color-wheel";
import { FocusIcon } from "@/lib/okui/icons/focus";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";
import { LayersIcon } from "@/lib/okui/icons/layers";
import { LayoutDashboardIcon } from "@/lib/okui/icons/layout-dashboard";
import { PaletteIcon } from "@/lib/okui/icons/palette";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { ShuffleIcon } from "@/lib/okui/icons/shuffle";
import { SquareIcon } from "@/lib/okui/icons/square";
import { TextCursorIcon } from "@/lib/okui/icons/text-cursor";

import { parseHex } from "../../_lib/color";
import { DEFAULT_LOOK, SHAPES, type CreateLook } from "../../_lib/create-state";
import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { PALETTE_GROUPS } from "../../_lib/palettes";
import { ACCENT_HEX, BASE_HEX, PREVIEW_ACCENTS, PREVIEW_BASES } from "../../_lib/preview-colors";
import {
  FIELD_VARIANTS,
  RADII,
  RADIUS_REM,
  type FieldVariant,
  type PreviewAccent,
  type PreviewBase,
  type Radius,
  type Shape,
  depthOf,
} from "../../_lib/preview-settings";
import { usePreviewTheme } from "../../_lib/preview-theme";
import { cn } from "../../_lib/utils";
import { DockedBar } from "../layout/docked-bar";
import { cornerGlyph, fieldGlyph, shapeGlyph } from "./glyphs";

const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
const DEFAULT_TINT = { hue: 250, chroma: 0.02 };
const DEFAULT_COLOR = "#7c3aed";
const HUES =
  "linear-gradient(to right, oklch(0.75 0.12 0), oklch(0.75 0.12 60), oklch(0.75 0.12 120), oklch(0.75 0.12 180), oklch(0.75 0.12 240), oklch(0.75 0.12 300), oklch(0.75 0.12 360))";
const WHEEL = "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)";
const BASE_SAME = "linear-gradient(135deg, var(--foreground) 50%, var(--muted-foreground) 50%)";

type Change = (patch: Partial<CreateLook>) => void;
/** How a control is named: by a label of its own or by the heading of its group. */
type Name = { "aria-label": string } | { "aria-labelledby": string };

/** A message with `{name}` slots filled in. */
function fill(text: string, values: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

// ---- The four segmented choices: the same in the bar and in the sheet ---------------------------

function VariantControl({
  look,
  onChange,
  name,
  locale,
  fullWidth = true,
}: {
  look: CreateLook;
  onChange: Change;
  name: Name;
  locale: Locale;
  fullWidth?: boolean;
}) {
  const m = siteMessages[locale];
  return (
    <Segmented
      size="sm"
      fullWidth={fullWidth}
      {...name}
      value={look.variant}
      onValueChange={(next) => next && onChange({ variant: next as FieldVariant })}
      options={FIELD_VARIANTS.map((variant) => ({
        value: variant,
        label: (
          <>
            {fieldGlyph(variant)}
            {m.variants[variant]}
          </>
        ),
      }))}
    />
  );
}

function ShapeControl({
  look,
  onChange,
  name,
  locale,
  fullWidth = true,
}: {
  look: CreateLook;
  onChange: Change;
  name: Name;
  locale: Locale;
  fullWidth?: boolean;
}) {
  const m = siteMessages[locale];
  return (
    <Segmented
      size="sm"
      fullWidth={fullWidth}
      {...name}
      value={look.shape}
      onValueChange={(next) => next && onChange({ shape: next as Shape })}
      options={SHAPES.map((shape) => ({
        value: shape,
        label: (
          <>
            {shapeGlyph(shape)}
            {m[shape]}
          </>
        ),
      }))}
    />
  );
}

function RadiusControl({
  look,
  onChange,
  name,
  locale,
  fullWidth = true,
}: {
  look: CreateLook;
  onChange: Change;
  name: Name;
  locale: Locale;
  fullWidth?: boolean;
}) {
  const m = siteMessages[locale];
  return (
    <Segmented
      size="sm"
      fullWidth={fullWidth}
      {...name}
      value={look.radius}
      onValueChange={(next) => next && onChange({ radius: next as Radius })}
      options={RADII.map((radius) => ({
        value: radius,
        label: (
          <>
            {cornerGlyph(RADIUS_REM[radius])}
            <span className="sr-only">{m.radii[radius]}</span>
          </>
        ),
      }))}
    />
  );
}

function RingControl({
  look,
  onChange,
  name,
  locale,
  fullWidth = true,
}: {
  look: CreateLook;
  onChange: Change;
  name: Name;
  locale: Locale;
  fullWidth?: boolean;
}) {
  const m = siteMessages[locale];
  return (
    <Segmented
      size="sm"
      fullWidth={fullWidth}
      {...name}
      value={look.ring ? "on" : "off"}
      onValueChange={(next) => next && onChange({ ring: next === "on" })}
      options={[
        { value: "off", label: m.ringOff },
        { value: "on", label: m.ringOn },
      ]}
    />
  );
}

// The variant's own depth is not stored, so it keeps following the variant.
const depthChoice = (look: CreateLook, raised: boolean) =>
  raised === depthOf(look.variant, null) ? null : raised;

export function DepthControl({
  look,
  onChange,
  name,
  locale,
}: {
  look: CreateLook;
  onChange: Change;
  name: Name;
  locale: Locale;
}) {
  const m = siteMessages[locale];
  return (
    <Segmented
      size="sm"
      fullWidth
      {...name}
      value={depthOf(look.variant, look.depth) ? "on" : "off"}
      onValueChange={(next) => next && onChange({ depth: depthChoice(look, next === "on") })}
      options={[
        { value: "off", label: m.depthOff },
        { value: "on", label: m.depthOn },
      ]}
    />
  );
}

// ---- Colors ------------------------------------------------------------------------------------

/** A color to choose: a dot and its name, a radio of the group, drawn as a chip of the toolbar. */
function Chip({
  name,
  label,
  fill: dot,
  checked,
  onSelect,
  ref,
}: {
  name: string;
  label: string;
  fill: string;
  checked: boolean;
  onSelect: () => void;
  ref?: (node: HTMLLabelElement | null) => void;
}) {
  return (
    <label ref={ref} className="cp-chip ok-hover" data-checked={checked || undefined}>
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        onClick={checked ? onSelect : undefined}
      />
      <i aria-hidden="true" className="cp-dot" style={{ background: dot }} />
      <span>{label}</span>
    </label>
  );
}

/** The bases to choose from, with a tint of your own at the end. */
function BaseChips({
  look,
  onChange,
  group,
  name,
  locale,
  onOwn,
  ownRef,
}: {
  look: CreateLook;
  onChange: Change;
  group: Name;
  name: string;
  locale: Locale;
  /** Called when the tint of your own is chosen, so its editor can open. */
  onOwn?: () => void;
  ownRef?: (node: HTMLLabelElement | null) => void;
}) {
  const c = siteMessages[locale].create;
  const tint = look.tint ?? DEFAULT_TINT;
  return (
    <div role="radiogroup" {...group} className="cp-chips">
      {PREVIEW_BASES.map((base) => (
        <Chip
          key={base}
          name={name}
          label={capital(base)}
          fill={BASE_HEX[base as PreviewBase]}
          checked={!look.tint && look.base === base}
          onSelect={() => onChange({ base, tint: null })}
        />
      ))}
      <Chip
        ref={ownRef}
        name={name}
        label={c.tint}
        fill={HUES}
        checked={Boolean(look.tint)}
        onSelect={() => {
          if (!look.tint) onChange({ tint });
          onOwn?.();
        }}
      />
    </div>
  );
}

/** The accents to choose from: Same as base first, a color of your own last. */
function AccentChips({
  look,
  onChange,
  group,
  name,
  locale,
  onOwn,
  ownRef,
}: {
  look: CreateLook;
  onChange: Change;
  group: Name;
  name: string;
  locale: Locale;
  onOwn?: () => void;
  ownRef?: (node: HTMLLabelElement | null) => void;
}) {
  const c = siteMessages[locale].create;
  return (
    <div role="radiogroup" {...group} className="cp-chips">
      <Chip
        name={name}
        label={c.accentBase}
        fill={BASE_SAME}
        checked={!look.color && look.accent === null}
        onSelect={() => onChange({ accent: null, color: null })}
      />
      {PREVIEW_ACCENTS.map((accent) => (
        <Chip
          key={accent}
          name={name}
          label={capital(accent)}
          fill={ACCENT_HEX[accent as PreviewAccent]}
          checked={!look.color && look.accent === accent}
          onSelect={() => onChange({ accent, color: null })}
        />
      ))}
      <Chip
        ref={ownRef}
        name={name}
        label={c.custom}
        fill={look.color ?? WHEEL}
        checked={Boolean(look.color)}
        onSelect={() => {
          if (!look.color) onChange({ color: look.color ?? DEFAULT_COLOR });
          onOwn?.();
        }}
      />
    </div>
  );
}

/** The two sliders that make a tint for the grays. */
function TintEditor({
  look,
  onChange,
  locale,
}: {
  look: CreateLook;
  onChange: Change;
  locale: Locale;
}) {
  const c = siteMessages[locale].create;
  const tint = look.tint ?? DEFAULT_TINT;
  return (
    <>
      <label className="own-field">
        {c.hue}
        <input
          type="range"
          dir="ltr"
          min={0}
          max={360}
          step={1}
          value={tint.hue}
          onChange={(event) => onChange({ tint: { ...tint, hue: Number(event.target.value) } })}
          style={{ backgroundImage: HUES }}
          className="create-hue ok-focus-ring"
        />
      </label>
      <label className="own-field">
        {c.amount}
        <input
          type="range"
          dir="ltr"
          min={0}
          max={0.04}
          step={0.001}
          value={tint.chroma}
          onChange={(event) => onChange({ tint: { ...tint, chroma: Number(event.target.value) } })}
          className="create-amount ok-focus-ring"
        />
      </label>
    </>
  );
}

/** The picker and the hex field that make an accent of your own. */
function ColorEditor({
  look,
  onChange,
  locale,
}: {
  look: CreateLook;
  onChange: Change;
  locale: Locale;
}) {
  const c = siteMessages[locale].create;
  // What is typed in the hex field before it is a color.
  const [draft, setDraft] = useState<string | null>(null);
  const color = look.color ?? DEFAULT_COLOR;

  function pick(next: string) {
    setDraft(next);
    if (!parseHex(next)) return;
    const hex = `#${next.replace(/^#/, "").toLowerCase()}`;
    onChange({
      color: hex.length === 4 ? `#${[...hex.slice(1)].map((ch) => ch + ch).join("")}` : hex,
    });
  }

  return (
    <div className="own-color-row">
      <label className="own-field">
        {c.pick}
        <input
          type="color"
          value={color}
          onChange={(event) => pick(event.target.value)}
          className="create-picker ok-focus-ring"
        />
      </label>
      <label className="own-field own-grow">
        {c.hex}
        <Input
          dir="ltr"
          fullWidth
          size="sm"
          value={draft ?? color}
          onChange={(event) => pick(event.target.value)}
          onBlur={() => setDraft(null)}
          aria-invalid={parseHex(draft ?? color) === null || undefined}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
        />
      </label>
    </div>
  );
}

/** What the page says when a color had to move to keep the text readable. */
function Adjusted({ look, locale }: { look: CreateLook; locale: Locale }) {
  const theme = usePreviewTheme(look);
  const c = siteMessages[locale].create;
  return (
    <p role="status" className="create-note" hidden={!theme?.adjusted}>
      {theme?.adjusted ? c.adjusted : null}
    </p>
  );
}

// ---- The bar -----------------------------------------------------------------------------------

// The value of a color combobox: a color name, or one of these two words.
const OWN = "custom";
const SAME = "same";

/** `hint` is the long form of a short label, for the hover hint and for assistive technology. */
type ColorOption = { value: string; label: string; dot: string; hint?: string };

/** What the popup of a color combobox draws: groups as the Colors page has them, options with a dot. */
function renderColors(entries: readonly unknown[]): ReactNode {
  return entries.map((entry, index) => {
    const item = entry as { type?: string; label?: string; items?: unknown[]; value?: string };
    if (item.type === "group") {
      return (
        <SelectGroup key={`group-${index}`}>
          <SelectGroupLabel>{item.label}</SelectGroupLabel>
          {renderColors(item.items ?? [])}
        </SelectGroup>
      );
    }
    const option = entry as ColorOption;
    return (
      <SelectItem
        key={option.value}
        value={option.value}
        label={option.label}
        title={option.hint}
        aria-description={option.hint}
      >
        {/* A plain dot, not a SelectItemIcon: the field draws its own, so the library's copy of the chosen
            item's icon must not appear in the input as well. */}
        <i aria-hidden="true" className="cp-dot" style={{ background: option.dot }} />
        {option.label}
      </SelectItem>
    );
  });
}

/**
 * A color choice in the bar: a searchable combobox with a dot and a name for each option, in groups
 * like the Colors page's (neutral, tinted, colors), "Same as base" first for the accent and "Custom"
 * last. Custom opens a small panel with the editor and the note on contrast, and stays one press
 * away through a button while it is the choice.
 */
function ColorCombo({
  kind,
  look,
  onChange,
  locale,
}: {
  kind: "base" | "accent";
  look: CreateLook;
  onChange: Change;
  locale: Locale;
}) {
  const m = siteMessages[locale];
  const c = m.create;
  const title = kind === "base" ? m.previewBase : m.previewAccent;
  const own = kind === "base" ? Boolean(look.tint) : Boolean(look.color);
  const [open, setOpen] = useState(false);
  const [field, setField] = useState<HTMLElement | null>(null);
  const groups = (names: readonly string[], hex: Record<string, string>) =>
    PALETTE_GROUPS.map(({ group, names: all }) => ({
      type: "group" as const,
      label: m.colorsPage.groups[group],
      items: all
        .filter((name) => names.includes(name))
        .map((name) => ({ value: name, label: capital(name), dot: hex[name] ?? "" })),
    })).filter((entry) => entry.items.length > 0);
  const items: (ColorOption | { type: "group"; label: string; items: ColorOption[] })[] =
    kind === "base"
      ? [...groups(PREVIEW_BASES, BASE_HEX), { value: OWN, label: c.tint, dot: HUES }]
      : [
          { value: SAME, label: c.accentSame, dot: BASE_SAME, hint: c.accentSameHint },
          ...groups(PREVIEW_ACCENTS, ACCENT_HEX),
          { value: OWN, label: c.custom, dot: look.color ?? WHEEL },
        ];
  const value =
    kind === "base" ? (look.tint ? OWN : look.base) : look.color ? OWN : (look.accent ?? SAME);

  const current = items
    .flatMap((entry) => ("items" in entry ? entry.items : [entry]))
    .find((entry) => entry.value === value);

  function choose(next: string | null) {
    if (!next) return;
    if (kind === "base") {
      if (next === OWN) {
        onChange({ tint: look.tint ?? DEFAULT_TINT });
        setOpen(true);
      } else onChange({ base: next as PreviewBase, tint: null });
    } else if (next === OWN) {
      onChange({ color: look.color ?? DEFAULT_COLOR });
      setOpen(true);
    } else onChange({ accent: next === SAME ? null : (next as PreviewAccent), color: null });
    if (next !== OWN) setOpen(false);
  }

  return (
    <div className="dock-combo" ref={setField}>
      {/* The chosen color's dot sits at the start of the field, over the input's padding. */}
      <i
        aria-hidden="true"
        className="cp-dot dock-combo-dot"
        style={{ background: current?.dot }}
      />
      <Select
        combobox
        size="sm"
        items={items as never}
        value={value}
        onValueChange={(next) => choose(next as string | null)}
      >
        <SelectTrigger
          aria-label={title}
          title={current?.hint}
          aria-description={current?.hint}
          // The name of the chosen color is selected on entry, so typing replaces it as a search.
          onFocus={(event) => (event.currentTarget as unknown as HTMLInputElement).select()}
          className={cn("[&_input]:ps-4", "w-[7.5rem]")}
        />
        <SelectContent className="min-w-52 bg-[color-mix(in_oklab,var(--card)_92%,transparent)] shadow-md backdrop-blur-[16px] backdrop-saturate-[1.4]">
          {(state: { items: unknown[] }) => renderColors(state.items)}
        </SelectContent>
      </Select>
      {own ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={fill(c.editCustom, { name: title })}
              />
            }
          >
            <Icon icon={PaletteIcon} />
          </PopoverTrigger>
          <PopoverContent
            anchor={field}
            align="start"
            aria-label={`${title}: ${kind === "base" ? c.tint : c.custom}`}
            className="cp-popover"
          >
            {kind === "base" ? (
              <TintEditor look={look} onChange={onChange} locale={locale} />
            ) : (
              <ColorEditor look={look} onChange={onChange} locale={locale} />
            )}
            <Adjusted look={look} locale={locale} />
            <p className="create-note">{c.contrast}</p>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}

/** A small mark before a group of the bar. It names nothing: the control after it is named. */
function Mark({ icon, title }: { icon: IconData; title: string }) {
  return (
    <span className="dock-mark" title={title} aria-hidden="true">
      <Icon icon={icon} size={14} />
    </span>
  );
}

/**
 * The Customize bar: the choices of the look in one row, docked under the floating header like the
 * toolbar of the Colors page. Variant, Shape, Radius and Focus ring are segmented controls, with a toggle for depth beside the variant; Base
 * and Accent are chips that open their colors; Shuffle and Start over are at the end, and the note
 * on contrast is behind an info button. Radius folds away under Sharp.
 */
export function CreateBar({
  locale,
  look,
  onChange,
  onShuffle,
  onReset,
  isDefault,
}: {
  locale: Locale;
  look: CreateLook;
  onChange: Change;
  onShuffle: () => void;
  onReset: () => void;
  isDefault: boolean;
}) {
  const m = siteMessages[locale];
  const c = m.create;
  const sharp = look.shape === "sharp";
  return (
    <DockedBar
      className="create-dock"
      exposeBottom="--dock-1-bottom"
      role="region"
      aria-label={c.controls}
    >
      <div className="dock-group">
        <VariantControl
          fullWidth={false}
          look={look}
          onChange={onChange}
          locale={locale}
          name={{ "aria-label": m.variant }}
        />
        {/* Beside the variant it belongs to, and one button wide: the row has no room for two. */}
        <Tooltip>
          <TooltipTrigger
            render={
              <Toggle
                size="sm"
                variant="outline"
                aria-label={m.depth}
                pressed={depthOf(look.variant, look.depth)}
                onPressedChange={(pressed) => onChange({ depth: depthChoice(look, pressed) })}
              />
            }
          >
            <Icon icon={LayersIcon} />
          </TooltipTrigger>
          <TooltipContent>{m.depth}</TooltipContent>
        </Tooltip>
      </div>
      <div className="dock-group">
        <ShapeControl
          fullWidth={false}
          look={look}
          onChange={onChange}
          locale={locale}
          name={{ "aria-label": m.shape }}
        />
      </div>
      <div className="dock-group dock-fold" data-collapsed={sharp || undefined} inert={sharp}>
        <Mark icon={LayoutDashboardIcon} title={m.radius} />
        <RadiusControl
          fullWidth={false}
          look={look}
          onChange={onChange}
          locale={locale}
          name={{ "aria-label": m.radius }}
        />
      </div>
      <div className="dock-group">
        <Mark icon={FocusIcon} title={m.focusRing} />
        <RingControl
          fullWidth={false}
          look={look}
          onChange={onChange}
          locale={locale}
          name={{ "aria-label": m.focusRing }}
        />
      </div>
      <div className="dock-group">
        <ColorCombo kind="base" look={look} onChange={onChange} locale={locale} />
        <ColorCombo kind="accent" look={look} onChange={onChange} locale={locale} />
      </div>
      <div className="dock-end">
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="ghost" size="icon-sm" aria-label={c.contrastInfo} />}
          >
            <Icon icon={InfoCircleIcon} />
          </TooltipTrigger>
          <TooltipContent>{c.contrast}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="ghost" size="icon-sm" aria-label={m.shuffle} />}
            onClick={onShuffle}
          >
            <Icon icon={ShuffleIcon} />
          </TooltipTrigger>
          <TooltipContent>{m.shuffle}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={c.startOver}
                disabled={isDefault}
              />
            }
            onClick={onReset}
          >
            <Icon icon={RefreshIcon} />
          </TooltipTrigger>
          <TooltipContent>{c.startOver}</TooltipContent>
        </Tooltip>
      </div>
    </DockedBar>
  );
}

// ---- The sheet ---------------------------------------------------------------------------------

/**
 * One part of the sheet: a quiet row with the icon and the name of the choice, and at its end a
 * button that puts the choice back as it was, which is only there while it differs.
 */
function Group({
  id,
  title,
  icon,
  changed,
  onReset,
  resetLabel,
  children,
}: {
  id: string;
  title: string;
  icon: IconData;
  changed: boolean;
  onReset: () => void;
  resetLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="cp-group" aria-labelledby={id}>
      <div className="cp-label">
        <h3 id={id}>
          <Icon icon={icon} size={14} />
          {title}
        </h3>
        {changed ? (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={resetLabel}
            title={resetLabel}
            onClick={onReset}
          >
            <Icon icon={RefreshIcon} size={12} />
          </Button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/**
 * The same choices as the bar, drawn upright as a sheet, for a screen too narrow for the bar: a head
 * (the name, the note, Shuffle and Start over, close), the groups with a reset each, and at the end
 * the note on contrast. Colors are visible chips, and a color of your own opens its editor beside.
 */
export function CreatePanel({
  locale,
  look,
  onChange,
  onShuffle,
  onReset,
  isDefault,
  onClose,
}: {
  locale: Locale;
  look: CreateLook;
  onChange: Change;
  onShuffle: () => void;
  onReset: () => void;
  isDefault: boolean;
  onClose?: () => void;
}) {
  const m = siteMessages[locale];
  const c = m.create;
  const ids = useId();
  const id = (name: string) => `${ids}-${name}`;
  const [own, setOwn] = useState<"base" | "accent" | null>(null);
  const [baseChip, setBaseChip] = useState<HTMLElement | null>(null);
  const [accentChip, setAccentChip] = useState<HTMLElement | null>(null);
  const reset = (name: string) => fill(c.resetGroup, { name });
  const named = (key: string): Name => ({ "aria-labelledby": id(key) });

  return (
    <>
      <header className="cp-head">
        <div className="cp-title">
          <p className="settings-title">{c.controls}</p>
          <p className="settings-note">{c.controlsNote}</p>
        </div>
        <ExpandingButtonGroup
          aria-label={c.controls}
          size="sm"
          variant="ghost"
          defaultExpanded={null}
          spacing={0}
          items={[
            {
              id: "shuffle",
              label: m.shuffle,
              icon: <Icon icon={ShuffleIcon} />,
              onSelect: onShuffle,
            },
            {
              id: "reset",
              label: c.startOver,
              icon: <Icon icon={RefreshIcon} />,
              disabled: isDefault,
              onSelect: onReset,
            },
          ]}
        />
        {onClose ? (
          <Button variant="ghost" size="icon-sm" aria-label={c.closeControls} onClick={onClose}>
            <Icon icon={CloseIcon} />
          </Button>
        ) : null}
      </header>

      <div className="cp-scroll">
        <div className="cp-body">
          <Group
            id={id("variant")}
            title={m.variant}
            icon={TextCursorIcon}
            changed={look.variant !== DEFAULT_LOOK.variant}
            onReset={() => onChange({ variant: DEFAULT_LOOK.variant })}
            resetLabel={reset(m.variant)}
          >
            <VariantControl
              look={look}
              onChange={onChange}
              locale={locale}
              name={named("variant")}
            />
          </Group>

          <Group
            id={id("depth")}
            title={m.depth}
            icon={LayersIcon}
            changed={depthOf(look.variant, look.depth) !== depthOf(look.variant, null)}
            onReset={() => onChange({ depth: null })}
            resetLabel={reset(m.depth)}
          >
            <DepthControl look={look} onChange={onChange} locale={locale} name={named("depth")} />
          </Group>

          <Group
            id={id("shape")}
            title={m.shape}
            icon={SquareIcon}
            changed={look.shape !== DEFAULT_LOOK.shape}
            onReset={() => onChange({ shape: DEFAULT_LOOK.shape })}
            resetLabel={reset(m.shape)}
          >
            <ShapeControl look={look} onChange={onChange} locale={locale} name={named("shape")} />
          </Group>

          <div
            className="setting-fold"
            data-collapsed={look.shape === "sharp" || undefined}
            inert={look.shape === "sharp"}
          >
            <div className="setting-fold-inner">
              <Group
                id={id("radius")}
                title={m.radius}
                icon={LayoutDashboardIcon}
                changed={look.radius !== DEFAULT_LOOK.radius}
                onReset={() => onChange({ radius: DEFAULT_LOOK.radius })}
                resetLabel={reset(m.radius)}
              >
                <RadiusControl
                  look={look}
                  onChange={onChange}
                  locale={locale}
                  name={named("radius")}
                />
              </Group>
            </div>
          </div>

          <Group
            id={id("ring")}
            title={m.focusRing}
            icon={FocusIcon}
            changed={look.ring !== DEFAULT_LOOK.ring}
            onReset={() => onChange({ ring: DEFAULT_LOOK.ring })}
            resetLabel={reset(m.focusRing)}
          >
            <RingControl look={look} onChange={onChange} locale={locale} name={named("ring")} />
          </Group>

          <Group
            id={id("base")}
            title={m.previewBase}
            icon={ColorWheelIcon}
            changed={look.base !== DEFAULT_LOOK.base || Boolean(look.tint)}
            onReset={() => {
              setOwn(null);
              onChange({ base: DEFAULT_LOOK.base, tint: null });
            }}
            resetLabel={reset(m.previewBase)}
          >
            <BaseChips
              look={look}
              onChange={(patch) => {
                if (!patch.tint) setOwn(null);
                onChange(patch);
              }}
              group={named("base")}
              name={id("base-chip")}
              locale={locale}
              ownRef={setBaseChip}
              onOwn={() => setOwn("base")}
            />
            <Popover
              open={own === "base" && Boolean(look.tint)}
              onOpenChange={(open) => !open && setOwn(null)}
            >
              <PopoverContent
                anchor={baseChip}
                side="inline-end"
                align="start"
                sideOffset={12}
                aria-label={`${m.previewBase}: ${c.tint}`}
                className="cp-popover"
              >
                <TintEditor look={look} onChange={onChange} locale={locale} />
                <p className="create-note">{c.contrast}</p>
              </PopoverContent>
            </Popover>
          </Group>

          <Group
            id={id("accent")}
            title={m.previewAccent}
            icon={ColorWheelIcon}
            changed={look.accent !== DEFAULT_LOOK.accent || Boolean(look.color)}
            onReset={() => {
              setOwn(null);
              onChange({ accent: DEFAULT_LOOK.accent, color: null });
            }}
            resetLabel={reset(m.previewAccent)}
          >
            <AccentChips
              look={look}
              onChange={(patch) => {
                if (!patch.color) setOwn(null);
                onChange(patch);
              }}
              group={named("accent")}
              name={id("accent-chip")}
              locale={locale}
              ownRef={setAccentChip}
              onOwn={() => setOwn("accent")}
            />
            <Popover
              open={own === "accent" && Boolean(look.color)}
              onOpenChange={(open) => !open && setOwn(null)}
            >
              <PopoverContent
                anchor={accentChip}
                side="inline-end"
                align="start"
                sideOffset={12}
                aria-label={`${m.previewAccent}: ${c.custom}`}
                className="cp-popover"
              >
                <ColorEditor look={look} onChange={onChange} locale={locale} />
                <p className="create-note">{c.contrast}</p>
              </PopoverContent>
            </Popover>
          </Group>

          <Adjusted look={look} locale={locale} />
        </div>
        <p className="create-foot">{c.contrast}</p>
      </div>
    </>
  );
}
