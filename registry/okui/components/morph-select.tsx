// SPDX-License-Identifier: Apache-2.0
"use client";

import { SelectItemText as SelectItemTextPrimitive } from "@ui-sdk/react/select";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemIcon,
  SelectLabel,
  SelectList,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  createSelectController,
  type ListData,
  type SelectSize,
  type SelectVariant,
} from "@/components/okui/select";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { controlSize, fieldStep, LIST_BODY, type ControlSize } from "@/lib/okui/control";
import { useFeedback, useOpenFeedback } from "@/lib/okui/feedback";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { searchFilter } from "@/lib/okui/search";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------------------------
// The data.
// ---------------------------------------------------------------------------------------------

/** One choice. `keywords` and `meta` are searched too, so "ch" can find Zurich by "switzerland". */
type MorphSelectOption = {
  value: string;
  label: string;
  /** Before the label, in the list and in the trigger once chosen. */
  icon?: React.ReactNode;
  /** A short trailing detail, such as a count or an offset. */
  meta?: string;
  /** A second line under the label, in the list. */
  description?: string;
  /** Words the search matches besides the label, separated by spaces. */
  keywords?: string;
  disabled?: boolean;
};

/** A heading over a run of options. */
type MorphSelectGroup = { label: string; options: MorphSelectOption[] };

/** A line between two runs of options. It is not a choice and screen readers skip it. */
type MorphSelectSeparator = { type: "separator" };

type MorphSelectItem = MorphSelectOption | MorphSelectGroup | MorphSelectSeparator;

const isGroup = (item: MorphSelectItem): item is MorphSelectGroup => "options" in item;
const isSeparator = (item: MorphSelectItem): item is MorphSelectSeparator => "type" in item;

type Model = {
  /** The items as the UI SDK's data, which is what the search narrows. */
  data: ListData<string>;
  /** Every option, in display order. */
  options: MorphSelectOption[];
  byValue: Map<string, MorphSelectOption>;
};

function buildModel(items: readonly MorphSelectItem[]): Model {
  const options: MorphSelectOption[] = [];
  const byValue = new Map<string, MorphSelectOption>();
  const leaf = (option: MorphSelectOption) => {
    options.push(option);
    byValue.set(option.value, option);
    return {
      value: option.value,
      label: option.label,
      disabled: option.disabled,
      // The meta is read by the search like a keyword, as the label is.
      keywords: [
        ...(option.keywords?.split(/\s+/) ?? []),
        ...(option.meta ? [option.meta] : []),
      ].filter(Boolean),
    };
  };
  const data = items.map((item) =>
    isSeparator(item)
      ? ({ type: "separator" } as const)
      : isGroup(item)
        ? ({ type: "group", label: item.label, items: item.options.map(leaf) } as const)
        : leaf(item),
  ) as ListData<string>;
  return { data, options, byValue };
}

// ---------------------------------------------------------------------------------------------
// Sizes and the surface.
// ---------------------------------------------------------------------------------------------

// What each control size sets on the popup: the inline space of the header (the field's side
// padding), the height it keeps so it sits exactly over the trigger, and the icon. The radius a
// growing surface starts from is the field's, `--ok-radius-control`, the same for every size.
const SIZE: Record<ControlSize, string> = {
  xs: "[--ok-morph-select-pad:var(--ok-control-xs-px)] [--ok-morph-select-head:var(--ok-control-xs)] [--ok-morph-select-icon:var(--ok-control-xs-icon)]",
  sm: "[--ok-morph-select-pad:var(--ok-control-sm-px)] [--ok-morph-select-head:var(--ok-control-sm)] [--ok-morph-select-icon:var(--ok-control-sm-icon)]",
  md: "[--ok-morph-select-pad:var(--ok-control-md-px)] [--ok-morph-select-head:var(--ok-control-md)] [--ok-morph-select-icon:var(--ok-control-md-icon)]",
  lg: "[--ok-morph-select-pad:var(--ok-control-lg-px)] [--ok-morph-select-head:var(--ok-control-lg)] [--ok-morph-select-icon:var(--ok-control-lg-icon)]",
  xl: "[--ok-morph-select-pad:var(--ok-control-xl-px)] [--ok-morph-select-head:var(--ok-control-xl)] [--ok-morph-select-icon:var(--ok-control-xl-icon)]",
  "2xl":
    "[--ok-morph-select-pad:var(--ok-control-2xl-px)] [--ok-morph-select-head:var(--ok-control-2xl)] [--ok-morph-select-icon:var(--ok-control-2xl-icon)]",
};

// The popup itself is only the box the morph happens in: it has the final size, no edge, no fill
// and no shadow, because the skin draws those while it grows. Only as a popover; a sheet keeps the
// surface of a Select's list. The scale and slide of a popup are off (the skin is the motion), and
// the fade at the end is what keeps the popup mounted until the skin has folded back.
//
// The skin and the panel read the component tokens off the popup: how far each edge of the skin is
// from the popup's, the header's width and inline padding, and the radius. They are zero, the
// panel's width, the header's own padding and the overlay's radius while open, and the trigger's
// size and radius while the popup is entering or leaving, which is what grows out of the trigger and
// folds back into it. The side it landed on (`data-side`) and the edge it keeps (`data-align`) decide
// which edges move. A bare field has no side padding, so its header starts with none.
const ROOT = [
  "[--ok-popup-duration:var(--ok-dur-modal)] [--ok-popup-scale:1] [--ok-popup-slide:0px]",
  "overflow-visible p-0",
  "data-[presentation=popover]:w-(--ok-morph-select-width)",
  "data-[presentation=popover]:rounded-none data-[presentation=popover]:border-0 data-[presentation=popover]:bg-transparent data-[presentation=popover]:shadow-none data-[presentation=popover]:outline-none",
  "data-ending-style:opacity-0",
  "[--ok-morph-select-bs:0px] [--ok-morph-select-be:0px] [--ok-morph-select-is:0px] [--ok-morph-select-ie:0px] [--ok-morph-select-hw:100%] [--ok-morph-select-hp:var(--ok-morph-select-pad)] [--ok-morph-select-r:var(--ok-radius-surface)]",
  "[&:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-r:var(--ok-radius-control)] [&:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-hw:var(--anchor-width)]",
  "[&:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-ie:calc(100%-var(--anchor-width))] [&:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-be:calc(100%-var(--anchor-height))]",
  "[&[data-align=end]:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-is:calc(100%-var(--anchor-width))] [&[data-align=end]:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-ie:0px]",
  "[&[data-side=top]:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-bs:calc(100%-var(--anchor-height))] [&[data-side=top]:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-be:0px]",
].join(" ");
const BARE_HEAD = "[&:is([data-starting-style],[data-ending-style])]:[--ok-morph-select-hp:0px]";

// How long the surface takes to grow, and to fold back (the exit ratio of a popup).
const MORPH =
  "duration-(--ok-dur-modal) ease-(--ok-ease-out) group-data-[ending-style]/popup:duration-[calc(var(--ok-dur-modal)*var(--ok-popup-exit-ratio))]";

// The surface: the fill, the hairline and the shadow of an overlay, from the trigger's rectangle to
// the popup's. It is drawn under the panel and never takes a press. It has no edge and no shadow
// while it is the size of the trigger, which has neither.
const SKIN = [
  "ok-edge-contrast pointer-events-none absolute z-0 rounded-(--ok-morph-select-r) border border-(--ok-edge-overlay) bg-(--ok-surface-float) shadow-lg",
  "inset-bs-(--ok-morph-select-bs) inset-be-(--ok-morph-select-be) inset-s-(--ok-morph-select-is) inset-e-(--ok-morph-select-ie)",
  "transition-[inset-block-start,inset-block-end,inset-inline-start,inset-inline-end,border-radius,box-shadow,border-color]",
  "group-data-[presentation=sheet]/popup:hidden",
  "group-data-[starting-style]/popup:border-transparent group-data-[starting-style]/popup:shadow-none group-data-[ending-style]/popup:border-transparent group-data-[ending-style]/popup:shadow-none",
  MORPH,
].join(" ");

// The panel holds the header and the list at their final size, and is clipped to the skin, so
// nothing in it is laid out again while the surface grows. The clip takes the four insets in the
// physical order, so the two inline ones swap in an RTL page.
const PANEL = [
  "relative z-10 flex flex-col group-data-[side=top]/popup:flex-col-reverse",
  "[clip-path:inset(var(--ok-morph-select-bs)_var(--ok-morph-select-ie)_var(--ok-morph-select-be)_var(--ok-morph-select-is)_round_var(--ok-morph-select-r))]",
  "rtl:[clip-path:inset(var(--ok-morph-select-bs)_var(--ok-morph-select-is)_var(--ok-morph-select-be)_var(--ok-morph-select-ie)_round_var(--ok-morph-select-r))]",
  "group-data-[presentation=sheet]/popup:[clip-path:none]",
  "transition-[clip-path]",
  MORPH,
].join(" ");

// The header is the trigger again: the same height, space, text and icon, so the eye sees one thing
// that grew. It is as wide as the trigger until the surface has grown, then as wide as the panel.
const HEAD = [
  "relative flex shrink-0 items-center",
  "w-(--ok-morph-select-hw) px-(--ok-morph-select-hp) group-data-[align=end]/popup:ms-auto",
  "transition-[width,padding-inline]",
  "group-data-[presentation=sheet]/popup:w-full group-data-[presentation=sheet]/popup:px-(--ok-morph-select-pad)",
  MORPH,
].join(" ");

// The gliding highlight: one bar that moves between the rows, a fill step that is one deeper over the
// chosen row. It rounds like a row (`rounded-inner` of the list's numbers), sits in the list and
// scrolls with it, and its first placement has no transition so it does not slide in from the top.
const GLIDE =
  "pointer-events-none absolute inset-x-(--ok-space-stack-xs) top-0 rounded-inner bg-(--ok-fill-2) opacity-0 transition-[transform,height,opacity,background-color] duration-(--ok-dur-hover) ease-(--ok-ease-out) data-instant:transition-none data-on:opacity-100 data-deeper:bg-(--ok-fill-3)";

// A row: the highlight is the glide, so the row itself stays clear. The list has `--ok-space-stack-xs`
// around it, so the text lines up with the header's.
const ROW =
  "z-10 px-[calc(var(--ok-morph-select-pad)-var(--ok-space-stack-xs))] data-highlighted:bg-transparent data-selected:data-highlighted:bg-transparent";

const LIST =
  "relative min-h-0 overflow-y-auto overscroll-contain max-h-(--ok-morph-select-list-max) group-data-[presentation=sheet]/popup:max-h-none";

// ---------------------------------------------------------------------------------------------
// The parts that are drawn for you.
// ---------------------------------------------------------------------------------------------

type Direction = 1 | -1;

const RollContext = React.createContext<Direction>(1);

// The chosen label in the header rolls up when the new one is later in the list and down when it
// is earlier. The old one leaves the way the new one comes from. Under reduced motion it is a fade.
const ROLL = {
  enter: (direction: Direction) => ({ y: direction > 0 ? "70%" : "-70%", opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (direction: Direction) => ({ y: direction > 0 ? "-70%" : "70%", opacity: 0 }),
};

function Roll({
  text,
  icon,
  muted,
  gap,
}: {
  text: string;
  icon?: React.ReactNode;
  muted: boolean;
  gap: string;
}) {
  const direction = React.useContext(RollContext);
  return (
    <span className="relative block min-w-0 flex-1 overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <m.span
          key={text}
          custom={direction}
          variants={ROLL}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: DURATION.menu, ease: EASE_OUT }}
          className={cn("flex items-center", gap, muted && "text-muted-foreground")}
        >
          {icon ? <span className="inline-flex shrink-0">{icon}</span> : null}
          <span className="min-w-0 truncate">{text}</span>
        </m.span>
      </AnimatePresence>
    </span>
  );
}

type ItemsOf = (entries: ListData<unknown>) => React.ReactNode;

// One row of the list: an icon, the label with what the search matched in bold, a second line,
// a trailing detail, and the check the select adds.
function renderOption(option: MorphSelectOption) {
  return (
    <SelectItem
      key={option.value}
      value={option.value}
      label={option.label}
      disabled={option.disabled}
      className={cn(ROW, option.description && "py-(--ok-space-stack-xs)")}
    >
      {option.icon ? <SelectItemIcon>{option.icon}</SelectItemIcon> : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <SelectItemTextPrimitive className="min-w-0 truncate">
          {(state: { segments: { text: string; match: boolean }[] }) =>
            state.segments.map((segment, index) =>
              segment.match ? (
                <b key={index} className="font-semibold">
                  {segment.text}
                </b>
              ) : (
                segment.text
              ),
            )
          }
        </SelectItemTextPrimitive>
        {option.description ? (
          <span className="truncate text-xs text-muted-foreground">{option.description}</span>
        ) : null}
      </span>
      {option.meta ? (
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{option.meta}</span>
      ) : null}
    </SelectItem>
  );
}

function entriesOf(byValue: Map<string, MorphSelectOption>): ItemsOf {
  const render: ItemsOf = (entries) =>
    entries.map((entry, index) => {
      if (typeof entry === "string") return null;
      if ("type" in entry) {
        if (entry.type === "separator") return <SelectSeparator key={`separator-${index}`} />;
        return (
          <SelectGroup key={`group-${index}`}>
            {entry.label ? <SelectGroupLabel>{entry.label}</SelectGroupLabel> : null}
            {render(entry.items as ListData<unknown>)}
          </SelectGroup>
        );
      }
      const option = byValue.get(String(entry.value));
      return option ? renderOption(option) : null;
    });
  return render;
}

// The bar that glides to the highlighted row. It reads the row off the list's own markup, so the
// keyboard, the pointer and the search all move it, and it follows a list that is filtered.
function useGlide(list: React.RefObject<HTMLElement | null>) {
  const bar = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const host = list.current;
    const glide = bar.current;
    if (!host || !glide) return;
    let placed = false;
    const place = () => {
      const row = host.querySelector<HTMLElement>('[data-slot="select-item"][data-highlighted]');
      if (!row) {
        glide.removeAttribute("data-on");
        return;
      }
      if (!placed) glide.setAttribute("data-instant", "");
      glide.toggleAttribute("data-deeper", row.hasAttribute("data-selected"));
      glide.style.transform = `translateY(${row.offsetTop}px)`;
      glide.style.height = `${row.offsetHeight}px`;
      glide.setAttribute("data-on", "");
      if (!placed) {
        placed = true;
        requestAnimationFrame(() =>
          requestAnimationFrame(() => glide.removeAttribute("data-instant")),
        );
      }
    };
    const observer = new MutationObserver(place);
    observer.observe(host, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-highlighted", "data-selected"],
    });
    place();
    return () => observer.disconnect();
  }, [list]);
  return bar;
}

// ---------------------------------------------------------------------------------------------
// The component.
// ---------------------------------------------------------------------------------------------

type MorphSelectProps = {
  /** The visible label, and the name of the trigger and the list. */
  label: string;
  /** Keeps the label for assistive technology only. */
  hideLabel?: boolean;
  /** The options in display order, with groups `{ label, options }` and `{ type: "separator" }`. */
  items: readonly MorphSelectItem[];
  /** The chosen value. Pass it to control the select. */
  value?: string | null;
  /** The value chosen at first, when uncontrolled. A form reset returns to it. */
  defaultValue?: string | null;
  /** Runs when a value is chosen, with its option. */
  onValueChange?: (value: string, option: MorphSelectOption) => void;
  /** Whether the list is open. Pass it to control it. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What the trigger shows while nothing is chosen. */
  placeholder?: string;
  /**
   * A search field in the header, in place of the trigger's text. `"auto"` turns it on above eight
   * options.
   */
  searchable?: boolean | "auto";
  /** The search field's placeholder. It is the chosen label, then the localized "Search". */
  searchPlaceholder?: string;
  /** The width of the open surface in pixels, never narrower than the trigger and the page. */
  panelWidth?: number;
  /** The tallest the list gets before it scrolls, in pixels. */
  maxListHeight?: number;
  /** Which edge of the trigger stays put while the surface grows, following the reading direction. */
  align?: "start" | "end";
  /** The name the value is submitted under in a form. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Marks the choice wrong: the fill turns red and the field shakes once. A Field sets it for you. */
  invalid?: boolean;
  /** A spinner in the trigger and the header. */
  loading?: boolean;
  /** The height of the trigger and the rows, from the control tokens, level with a Button and an Input. */
  size?: SelectSize;
  /** `soft` (default), a fill with no edge, or `bare`, with no box. The open surface is the same for both. */
  variant?: SelectVariant;
  /** Shows the soft focus halo. Off by default, as on an `Input`. */
  focusRing?: boolean;
  /** A `bare` trigger only: a thin line under the text while it has the keyboard focus. */
  focusLine?: boolean;
  /** The trigger fills the width of its container. It is `15rem` wide otherwise. */
  fullWidth?: boolean;
  /** The trigger is as wide as its label, up to `20rem`, like a pill. */
  fit?: boolean;
  /** On the trigger's box. */
  className?: string;
  /** What the list says when the search finds nothing. */
  emptyLabel?: React.ReactNode;
};

const PAGE = 8;

const isPrintable = (event: React.KeyboardEvent) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== " ";

// The keys a UI SDK select does not have, sent on as the keys it does: the select owns the
// highlight, so this asks it instead of moving a copy of its own.
function press(target: HTMLElement, key: string, times = 1, init: KeyboardEventInit = {}) {
  for (let index = 0; index < times; index += 1) {
    target.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
  }
}

/**
 * The morph of a `Select`: the trigger grows into the list. `Select` with `morph` loads this. It is
 * a `Select` (the same parts, the same keys, the same form support) that opens over its own trigger
 * instead of beside it: the surface grows from the trigger's rectangle to the list's, the trigger's
 * text stays where it was as the header, a single highlight glides between the rows, and the chosen
 * label rolls into the header as the surface folds back.
 */
function MorphSelect({
  label,
  hideLabel = false,
  items,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  placeholder,
  searchable = "auto",
  searchPlaceholder,
  panelWidth = 272,
  maxListHeight = 296,
  align = "start",
  name,
  required,
  disabled = false,
  readOnly = false,
  invalid = false,
  loading = false,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  fullWidth = false,
  fit = false,
  className,
  emptyLabel,
}: MorphSelectProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const step = fieldStep(size);
  const bundle = controlSize(step);
  const messages = useMessages();
  const model = React.useMemo(() => buildModel(items), [items]);
  const search = searchable === "auto" ? model.options.length > PAGE : searchable;
  const controller = React.useMemo(() => createSelectController<string, false>(), []);
  const host = React.useRef<HTMLDivElement>(null);
  const [anchorHeight, setAnchorHeight] = React.useState(0);
  const [direction, setDirection] = React.useState<Direction>(1);
  const [said, setSaid] = React.useState("");

  // The popup opens over the trigger, so its offset is minus the trigger's height.
  React.useLayoutEffect(() => {
    const field = host.current?.querySelector<HTMLElement>('[data-slot="select-field"]');
    if (!field) return;
    const measure = () => setAnchorHeight(field.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(field);
    return () => observer.disconnect();
  }, []);

  // The value the roll compares the next one with, in either mode of control.
  const [chosen, setChosen] = React.useState<string | null>(defaultValue ?? null);
  const current = value !== undefined ? value : chosen;

  const indexOf = (target: string | null) =>
    target === null ? -1 : model.options.findIndex((option) => option.value === target);

  const emit = useFeedback();
  const handleOpenChange = useOpenFeedback(onOpenChange);

  const handleValue = (next: string | null) => {
    if (next === null) return;
    const option = model.byValue.get(next);
    if (!option) return;
    setDirection(indexOf(next) >= indexOf(current) ? 1 : -1);
    setChosen(next);
    setSaid(messages.morphSelectChosen.replace("{label}", option.label));
    onValueChange?.(next, option);
    emit("select", { source: "pointer" });
  };

  const keys = (event: React.KeyboardEvent<HTMLElement>) => {
    const element = event.currentTarget;
    const isOpen = controller.isOpen();
    if (isOpen) {
      if (search && element.tagName !== "INPUT" && isPrintable(event)) {
        // A letter typed while the search field is still taking the focus joins what is typed.
        event.preventDefault();
        controller.setQuery(controller.getQuery() + event.key);
      } else if (event.key === "ArrowUp" && event.altKey) {
        // Picks what is highlighted and closes, as Enter does.
        event.preventDefault();
        press(element, "Enter");
      } else if (event.key === "PageDown" || event.key === "PageUp") {
        event.preventDefault();
        press(element, event.key === "PageDown" ? "ArrowDown" : "ArrowUp", PAGE);
      }
      return;
    }
    if (disabled || readOnly || event.currentTarget.tagName === "INPUT") return;
    if (event.key === "Home" || event.key === "End") {
      // Closed, they open on the first or the last option.
      event.preventDefault();
      press(element, "ArrowDown");
      requestAnimationFrame(() => press(element, event.key));
    } else if (search && isPrintable(event)) {
      // With a search, a letter typed on the closed trigger opens it and starts the search.
      event.preventDefault();
      controller.setOpen(true);
      requestAnimationFrame(() => controller.setQuery(event.key));
    }
  };

  const render = React.useMemo(() => entriesOf(model.byValue), [model]);
  // The open surface is as wide as the panel, never narrower than the trigger or wider than the page,
  // and the list is as tall as asked, never taller than what the page leaves under the header.
  const style = {
    "--ok-morph-select-width": `max(var(--anchor-width), min(${panelWidth}px, calc(100vw - 2rem)))`,
    "--ok-morph-select-list-max": `min(${maxListHeight}px, calc(var(--available-height) - var(--ok-morph-select-head)))`,
  } as React.CSSProperties;

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <RollContext.Provider value={direction}>
          <div
            ref={host}
            className={cn(
              "inline-flex min-w-0 flex-col gap-(--ok-space-stack-xs)",
              fullWidth && "w-full",
            )}
          >
            <Select<string, false>
              controller={controller}
              items={model.data}
              filter={searchFilter}
              virtualFocus
              size={size}
              variant={variant}
              focusRing={focusRing}
              focusLine={focusLine}
              fullWidth={fullWidth}
              invalid={invalid}
              loading={loading}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              name={name}
              placeholder={placeholder}
              value={value}
              defaultValue={defaultValue}
              onValueChange={handleValue}
              open={open}
              defaultOpen={defaultOpen}
              onOpenChange={handleOpenChange}
            >
              <SelectLabel className={hideLabel ? "sr-only" : undefined}>{label}</SelectLabel>
              <SelectTrigger
                onKeyDown={keys}
                className={cn(fit && "w-auto min-w-24 max-w-xs", className)}
              >
                {/* The icon comes from the data, so it shows before the list has ever opened. */}
                <SelectValue className={cn("flex items-center", bundle.gap)}>
                  {(value: { value: unknown; label: string; placeholder: boolean }) => (
                    <>
                      {value.placeholder || !model.byValue.get(String(value.value))?.icon ? null : (
                        <span className="inline-flex shrink-0">
                          {model.byValue.get(String(value.value))?.icon}
                        </span>
                      )}
                      <span className="min-w-0 truncate">
                        {value.placeholder
                          ? (placeholder ?? messages.selectPlaceholder)
                          : value.label.replace(/[\u2066-\u2069]/g, "")}
                      </span>
                    </>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent
                align={align}
                side="bottom"
                sideOffset={-anchorHeight}
                emptyLabel={emptyLabel}
                style={style}
                className={cn(ROOT, SIZE[step], variant === "bare" && BARE_HEAD)}
              >
                <Panel
                  step={step}
                  search={search}
                  searchPlaceholder={searchPlaceholder ?? model.byValue.get(current ?? "")?.label}
                  placeholder={placeholder}
                  loading={loading}
                  emptyLabel={emptyLabel}
                  render={render}
                  byValue={model.byValue}
                  onKeyDown={keys}
                  close={() => controller.close()}
                />
              </SelectContent>
            </Select>
            <span role="status" aria-live="polite" className="sr-only">
              {said}
            </span>
          </div>
        </RollContext.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}

type PanelProps = {
  step: ControlSize;
  search: boolean;
  searchPlaceholder?: string;
  placeholder?: string;
  loading: boolean;
  emptyLabel?: React.ReactNode;
  render: ItemsOf;
  byValue: Map<string, MorphSelectOption>;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  close: () => void;
};

// What is in the popup: the skin that grows, and over it the header and the list, clipped to it.
function Panel({
  step,
  search,
  searchPlaceholder,
  placeholder,
  loading,
  emptyLabel,
  render,
  byValue,
  onKeyDown,
  close,
}: PanelProps) {
  const messages = useMessages();
  const { height, gap, icon, text } = controlSize(step);
  const list = React.useRef<HTMLDivElement>(null);
  const glide = useGlide(list);
  const empty = placeholder ?? messages.selectPlaceholder;
  return (
    <>
      <span aria-hidden="true" data-slot="morph-select-skin" className={SKIN} />
      <div data-slot="morph-select-panel" className={PANEL}>
        <div
          data-slot="morph-select-head"
          data-search={search ? "" : undefined}
          // The header is a picture of the trigger, which is covered and still has the focus, so it
          // is hidden from screen readers; a press on it folds the surface back.
          aria-hidden={search ? undefined : true}
          onClick={search ? undefined : close}
          className={cn(
            HEAD,
            height,
            gap,
            icon,
            text,
            !search && "cursor-default group-data-[presentation=sheet]/popup:hidden",
          )}
        >
          {search ? (
            <>
              <SelectValue className="flex-none overflow-visible">
                {(value: { value: unknown; placeholder: boolean }) =>
                  value.placeholder ? null : (
                    <span className="inline-flex">{byValue.get(String(value.value))?.icon}</span>
                  )
                }
              </SelectValue>
              <SelectInput
                aria-label={searchPlaceholder ?? messages.search}
                placeholder={searchPlaceholder ?? messages.search}
                onKeyDown={onKeyDown}
              />
            </>
          ) : (
            <SelectValue className="flex-1 overflow-visible">
              {(value: { value: unknown; label: string; placeholder: boolean }) => (
                <Roll
                  gap={gap}
                  text={value.placeholder ? empty : value.label.replace(/[⁦-⁩]/g, "")}
                  icon={value.placeholder ? undefined : byValue.get(String(value.value))?.icon}
                  muted={value.placeholder}
                />
              )}
            </SelectValue>
          )}
          <span className="pointer-events-none flex shrink-0 items-center gap-(--ok-space-stack-xs)">
            {loading ? (
              <Loader
                aria-hidden
                size="sm"
                className="[--ok-loader-size:var(--ok-morph-select-icon)]"
              />
            ) : null}
            <Icon
              icon={ChevronDownIcon}
              aria-hidden="true"
              className="size-(--ok-morph-select-icon) rotate-180 text-muted-foreground transition-transform duration-(--ok-dur-hover) group-data-[starting-style]/popup:rotate-0 group-data-[ending-style]/popup:rotate-0"
            />
          </span>
        </div>
        <SelectEmpty>
          {(state) =>
            state.empty
              ? state.loading
                ? messages.loading
                : (emptyLabel ?? messages.noResults)
              : null
          }
        </SelectEmpty>
        <SelectList ref={list} className={cn(LIST, LIST_BODY)}>
          {(state: { items: ListData<unknown> }) => (
            <>
              <span
                aria-hidden="true"
                ref={glide}
                data-slot="morph-select-glide"
                className={GLIDE}
              />
              {render(state.items)}
            </>
          )}
        </SelectList>
      </div>
    </>
  );
}

export { MorphSelect };
export type {
  MorphSelectGroup,
  MorphSelectItem,
  MorphSelectOption,
  MorphSelectProps,
  MorphSelectSeparator,
};
