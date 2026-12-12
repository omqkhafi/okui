// SPDX-License-Identifier: Apache-2.0
"use client";

import { Button } from "@/components/okui/button";
import { ColorPicker } from "@/components/okui/color-picker";
import { Icon } from "@/components/okui/icon";
import { InputClear, InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/okui/popover";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { Slider } from "@/components/okui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import type { IconFamily, IconVariant } from "@/lib/okui/icon-render";
import { ICON_VARIANTS } from "@/lib/okui/icon-render";
import { HomeIcon } from "@/lib/okui/icons/home";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { SearchIcon } from "@/lib/okui/icons/search";
import { SquareIcon } from "@/lib/okui/icons/square";

import {
  DEFAULT_VIEW,
  SHAPE_ORDER,
  SIZE_RANGE,
  STROKE_RANGE,
  hasSecondTone,
  hexColor,
  type IconsView,
} from "../../_lib/icons-view";
import { fill } from "../../_lib/colors-page";
import type { Locale } from "../../_lib/locale";
import type { SiteMessages } from "../../_lib/messages";
import { DockedBar } from "../layout/docked-bar";
import type { ChangeView } from "./use-icons-view";

export type IconsMessages = SiteMessages["iconsPage"];
export type CategoryName = { id: string; name: Record<Locale, string> };

const ALL = "all";
const SWATCHES = ["#dc2626", "#ea580c", "#d97706", "#16a34a", "#2563eb", "#7c3aed", "#db2777"];
/** The choices about the drawing, which Reset puts back. */
const DRAWN = ["family", "variant", "size", "stroke", "color", "secondary"] as const;
/** Where the picker starts when no color is chosen. */
const PICKER_START = "#2563eb";

function ColorControl({
  label,
  unset,
  reset,
  value,
  onChange,
}: {
  label: string;
  /** What the control says while no color is chosen. */
  unset: string;
  reset: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <span
          aria-hidden="true"
          className="icons-swatch"
          style={value ? { background: value } : undefined}
        />
        {label}
        <span className="sr-only">: {value || unset}</span>
      </PopoverTrigger>
      <PopoverContent className="w-auto" aria-label={label}>
        <ColorPicker
          aria-label={label}
          size="sm"
          formatSwitch={false}
          format="hex"
          swatches={SWATCHES}
          value={value || PICKER_START}
          onValueChange={(next) => {
            const color = hexColor(next);
            if (color) onChange(color);
          }}
        />
        <Button variant="ghost" size="sm" disabled={!value} onClick={() => onChange("")}>
          {reset}
        </Button>
      </PopoverContent>
    </Popover>
  );
}

function RangeControl({
  label,
  value,
  range,
  onChange,
}: {
  label: string;
  value: number;
  range: { min: number; max: number; step: number };
  onChange: (value: number) => void;
}) {
  return (
    // The stepped look writes nothing in its track, so the name and the value stand beside it. They
    // are for the eye: the slider has both already.
    <div className="icons-range">
      <span aria-hidden="true" className="icons-range-label">
        {label}
      </span>
      {/* The slider fills its box: a width on the slider itself would lose to its own classes. */}
      <div className="icons-range-track">
        <Slider
          variant="stepped"
          size="sm"
          // As tall as the other controls of the bar, and round like them.
          className="[--ok-radius-control:var(--ok-radius-control-sm)] [--ok-slider-track:var(--ok-control-sm)]"
          aria-label={label}
          min={range.min}
          max={range.max}
          step={range.step}
          value={value}
          onValueChange={(next) => onChange(next as number)}
        />
      </div>
      <span aria-hidden="true" dir="ltr" className="icons-range-value">
        {value}
      </span>
    </div>
  );
}

/** A choice drawn as an icon, with its name in a tooltip. */
function IconChoice({
  value,
  label,
  children,
}: {
  value: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={<SegmentedItem value={value} aria-label={label} className="px-2" />}>
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The controls, in a bar that stays under the site header on a wide screen: search and category,
 * then how the icons are drawn. The search field says how many icons it looks in. A second color is offered only for the styles with a second tone.
 */
export function IconsToolbar({
  view,
  change,
  categories,
  locale,
  m,
  status,
  listed,
}: {
  view: IconsView;
  change: ChangeView;
  categories: readonly CategoryName[];
  locale: Locale;
  m: IconsMessages;
  /** How many icons are shown, for a screen reader. */
  status: string;
  /** The number of icons the search looks in. */
  listed: number;
}) {
  const items = [
    { value: ALL, label: m.allCategories },
    ...categories.map((category) => ({ value: category.id, label: category.name[locale] })),
  ];
  const changed = DRAWN.some((key) => view[key] !== DEFAULT_VIEW[key]);

  return (
    <DockedBar className="icons-bar" exposeBottom="--icons-bar-bottom">
      <div role="search" aria-label={m.controls} className="icons-bar-row">
        <InputGroup className="icons-search" size="sm">
          <InputGroupAddon>
            <Icon icon={SearchIcon} />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={m.search}
            placeholder={fill(m.searchPlaceholder, { count: listed })}
            value={view.query}
            maxLength={80}
            onValueChange={(query) => change({ query })}
          />
          <InputClear />
        </InputGroup>
        <div className="icons-category">
          <Select
            size="sm"
            fullWidth
            items={items}
            value={view.category || ALL}
            onValueChange={(value) => value && change({ category: value === ALL ? "" : value })}
          >
            <SelectTrigger aria-label={m.category} />
            <SelectContent />
          </Select>
        </div>
        <Segmented
          size="sm"
          aria-label={m.shape}
          value={view.family}
          onValueChange={(next) => next && change({ family: next as IconFamily })}
        >
          {SHAPE_ORDER.map((family) => (
            <IconChoice key={family} value={family} label={m.shapes[family]}>
              <Icon icon={SquareIcon} family={family} />
            </IconChoice>
          ))}
        </Segmented>
        <Segmented
          size="sm"
          aria-label={m.style}
          value={view.variant}
          onValueChange={(next) => next && change({ variant: next as IconVariant })}
        >
          {ICON_VARIANTS.map((variant) => (
            <IconChoice key={variant} value={variant} label={m.styles[variant]}>
              <Icon icon={HomeIcon} family={view.family} variant={variant} />
            </IconChoice>
          ))}
        </Segmented>
        <RangeControl
          label={m.size}
          value={view.size}
          range={SIZE_RANGE}
          onChange={(size) => change({ size })}
        />
        <RangeControl
          label={m.stroke}
          value={view.stroke}
          range={STROKE_RANGE}
          onChange={(stroke) => change({ stroke })}
        />
        <ColorControl
          label={m.color}
          unset={m.textColor}
          reset={m.useTextColor}
          value={view.color}
          onChange={(color) => change({ color })}
        />
        {hasSecondTone(view.variant) ? (
          <ColorControl
            label={m.secondColor}
            unset={m.ownTone}
            reset={m.useOwnTone}
            value={view.secondary}
            onChange={(secondary) => change({ secondary })}
          />
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          disabled={!changed}
          onClick={() => change(Object.fromEntries(DRAWN.map((key) => [key, DEFAULT_VIEW[key]])))}
        >
          <Icon icon={RefreshIcon} />
          {m.reset}
        </Button>
        <p role="status" className="sr-only">
          {status}
        </p>
      </div>
    </DockedBar>
  );
}
