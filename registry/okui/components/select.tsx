// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Select as SelectPrimitive,
  SelectArrow as SelectArrowPrimitive,
  SelectClear as SelectClearPrimitive,
  SelectContent as SelectContentPrimitive,
  SelectEmpty as SelectEmptyPrimitive,
  SelectGroup as SelectGroupPrimitive,
  SelectGroupLabel as SelectGroupLabelPrimitive,
  SelectInput as SelectInputPrimitive,
  SelectItem as SelectItemPrimitive,
  SelectItemIcon as SelectItemIconPrimitive,
  SelectItemIndicator as SelectItemIndicatorPrimitive,
  SelectItemText as SelectItemTextPrimitive,
  SelectLabel as SelectLabelPrimitive,
  SelectList as SelectListPrimitive,
  SelectScrollDownArrow as SelectScrollDownArrowPrimitive,
  SelectScrollUpArrow as SelectScrollUpArrowPrimitive,
  SelectSelectAll as SelectSelectAllPrimitive,
  SelectSeparator as SelectSeparatorPrimitive,
  SelectStatus as SelectStatusPrimitive,
  SelectTrigger as SelectTriggerPrimitive,
  SelectValue as SelectValuePrimitive,
  SelectValueIcon as SelectValueIconPrimitive,
  createSelectController,
  type ListAnnouncement,
  type ListData,
  type SelectProps as SelectPrimitiveProps,
} from "@ui-sdk/react/select";
import {
  Combobox as ComboboxPrimitive,
  ComboboxArrow,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxChipsOverflow,
  ComboboxClear,
  ComboboxContent,
  ComboboxCreate,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIcon,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxSelectAll,
  ComboboxSeparator,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxValueIcon,
  createComboboxController,
} from "@ui-sdk/react/combobox";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import type { MorphSelectProps } from "@/components/okui/morph-select";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  CHIP_BOX,
  CHIP_REMOVE_BOX,
  chipSize,
  controlSize,
  fieldFocus,
  fieldStep,
  GROUP_BOX,
  LIST_BODY,
  LIST_ROW,
  LIST_SURFACE,
  rowSize,
  type ControlSize,
} from "@/lib/okui/control";
import { useOpenFeedback, useSelectFeedback } from "@/lib/okui/feedback";
import { AddIcon } from "@/lib/okui/icons/add";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ChevronUpIcon } from "@/lib/okui/icons/chevron-up";
import { CloseIcon } from "@/lib/okui/icons/close";
import { MinusIcon } from "@/lib/okui/icons/minus";
import { SearchIcon } from "@/lib/okui/icons/search";
import { cn } from "@/lib/utils";

// The morph, its motion and the search helper load when a Select first has `morph`, so a plain
// Select carries none of that.
const MorphSelect = React.lazy(() =>
  import("@/components/okui/morph-select").then((module) => ({
    default: module.MorphSelect,
  })),
);

// The root takes a different value type for one value and for several; what is left of the props
// after the extras are taken out has lost which, so they go on loosely.
type LooseRoot = React.ComponentType<Record<string, unknown> & { children?: React.ReactNode }>;

// A select and a combobox are two UI SDK primitives with the same parts, and each part only works
// inside its own. `combobox` on `Select` picks the set, and every part below reads it from the
// context, so one `Select` is both: a button that opens a list, or a field you type in.
const SELECT_PARTS = {
  Root: SelectPrimitive,
  Arrow: SelectArrowPrimitive,
  Clear: SelectClearPrimitive,
  Content: SelectContentPrimitive,
  Empty: SelectEmptyPrimitive,
  Group: SelectGroupPrimitive,
  GroupLabel: SelectGroupLabelPrimitive,
  Input: SelectInputPrimitive,
  Item: SelectItemPrimitive,
  ItemIcon: SelectItemIconPrimitive,
  ItemIndicator: SelectItemIndicatorPrimitive,
  ItemText: SelectItemTextPrimitive,
  Label: SelectLabelPrimitive,
  List: SelectListPrimitive,
  SelectAll: SelectSelectAllPrimitive,
  Separator: SelectSeparatorPrimitive,
  Status: SelectStatusPrimitive,
  Value: SelectValuePrimitive,
  ValueIcon: SelectValueIconPrimitive,
};
const COMBOBOX_PARTS = {
  Root: ComboboxPrimitive,
  Arrow: ComboboxArrow,
  Clear: ComboboxClear,
  Content: ComboboxContent,
  Empty: ComboboxEmpty,
  Group: ComboboxGroup,
  GroupLabel: ComboboxGroupLabel,
  Input: ComboboxInput,
  Item: ComboboxItem,
  ItemIcon: ComboboxItemIcon,
  ItemIndicator: ComboboxItemIndicator,
  ItemText: ComboboxItemText,
  Label: ComboboxLabel,
  List: ComboboxList,
  SelectAll: ComboboxSelectAll,
  Separator: ComboboxSeparator,
  Status: ComboboxStatus,
  Value: ComboboxValue,
  ValueIcon: ComboboxValueIcon,
} as unknown as typeof SELECT_PARTS;

const partsOf = (combobox: boolean) => (combobox ? COMBOBOX_PARTS : SELECT_PARTS);

// Component tokens (rule 13), set on the field by its control size and read by its parts, written in
// full so Tailwind finds each class. The clear button and the combobox arrow are two control sizes
// below the field (a `md` field of 32px holds an `xs` button of 24px), held at `xs`:
//   --ok-select-field    the height of the field, its control size (a field of chips is never lower)
//   --ok-select-button   the side of the clear button and of the combobox arrow
//   --ok-select-px       the side padding of a soft field, which the arrow button gives back
//   --ok-select-icon     the icon of the field and of its parts, and the size of its spinner
//   --ok-select-chip-px  the space before the text of a chip, twice the room around it
const TOKENS: Record<ControlSize, string> = {
  xs: "[--ok-select-field:var(--ok-control-xs)] [--ok-select-button:var(--ok-control-xs)] [--ok-select-px:var(--ok-control-xs-px)] [--ok-select-icon:var(--ok-control-xs-icon)]",
  sm: "[--ok-select-field:var(--ok-control-sm)] [--ok-select-button:var(--ok-control-xs)] [--ok-select-px:var(--ok-control-sm-px)] [--ok-select-icon:var(--ok-control-sm-icon)]",
  md: "[--ok-select-field:var(--ok-control-md)] [--ok-select-button:var(--ok-control-xs)] [--ok-select-px:var(--ok-control-md-px)] [--ok-select-icon:var(--ok-control-md-icon)]",
  lg: "[--ok-select-field:var(--ok-control-lg)] [--ok-select-button:var(--ok-control-sm)] [--ok-select-px:var(--ok-control-lg-px)] [--ok-select-icon:var(--ok-control-lg-icon)]",
  xl: "[--ok-select-field:var(--ok-control-xl)] [--ok-select-button:var(--ok-control-md)] [--ok-select-px:var(--ok-control-xl-px)] [--ok-select-icon:var(--ok-control-xl-icon)]",
  "2xl":
    "[--ok-select-field:var(--ok-control-2xl)] [--ok-select-button:var(--ok-control-lg)] [--ok-select-px:var(--ok-control-2xl-px)] [--ok-select-icon:var(--ok-control-2xl-icon)]",
};

// The Button size of the clear button and the arrow inside a field: two sizes below it.
const INNER_BUTTON: Record<ControlSize, "icon-xs" | "icon-sm" | "icon" | "icon-lg"> = {
  xs: "icon-xs",
  sm: "icon-xs",
  md: "icon-xs",
  lg: "icon-sm",
  xl: "icon",
  "2xl": "icon-lg",
};

// The Button size of a clear button beside the field: as high as the field.
const BESIDE_BUTTON: Record<
  ControlSize,
  NonNullable<Parameters<typeof buttonVariants>[0]>["size"]
> = {
  xs: "icon-xs",
  sm: "icon-sm",
  md: "icon",
  lg: "icon-lg",
  xl: "icon-xl",
  "2xl": "icon-2xl",
};

// The arrow button sits the same room from the end edge as from the top and bottom: half of what the
// field has over the button, less the side padding the field already keeps. A bare field has none.
const END_ROOM =
  "me-[calc((var(--ok-select-field)-var(--ok-select-button))/2-var(--ok-select-px))]";

type SelectSize = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

// `soft` is a fill and no edge, one step more under the pointer; `bare` is the text and the arrow with
// no box and no side padding, for a container that draws its own. Both come from `GROUP_BOX`.
type SelectVariant = FieldVariant;

type SelectState = {
  variant: SelectVariant;
  /** Whether the field draws the soft focus halo. */
  focusRing: boolean;
  /** Whether a bare field draws a line under its text on focus. */
  focusLine: boolean;
  /** Whether it is a combobox: a field you type in, with the same parts. */
  combobox: boolean;
  multiple: boolean;
  /** Whether chips that do not fit on one line collapse into a count. */
  collapseChips: boolean;
  size: SelectSize;
  fullWidth: boolean;
  invalid: boolean;
  success: boolean;
  loading: boolean;
  clearable: boolean;
  disabled: boolean;
  readOnly: boolean;
  items: ListData<unknown> | undefined;
  placeholder: string;
  /** The field's box, which the list opens against. */
  shell: HTMLElement | null;
  setShell: (element: HTMLElement | null) => void;
};

const SelectContext = React.createContext<SelectState | null>(null);

function useSelectState(): SelectState {
  const state = React.useContext(SelectContext);
  if (!state) throw new Error("A part of Select must sit inside a Select.");
  return state;
}

/** The row of an open list at the field's size: its height, side padding, gap, icon and text. */
function useRow() {
  return rowSize(fieldStep(useSelectState().size));
}

// The field: the fill and the focus mark of every field, read from the trigger inside it. The trigger
// takes none of its own, and a press anywhere in the box reaches it (see TRIGGER).
const SURFACE = [
  "group/field relative inline-flex min-w-0 items-center",
  "has-[[aria-readonly=true]]:bg-transparent has-[[aria-readonly=true]]:hover:bg-transparent",
  "has-[[data-slot=select-trigger]:disabled]:opacity-(--ok-disabled-opacity) has-[[data-slot=select-trigger]:disabled]:pointer-events-none",
].join(" ");

// The button spans the box: its ::after covers the whole field, so a press on the arrow or the
// padding opens the list. The clear button sits above it.
const TRIGGER =
  "ok-text flex h-full min-w-0 flex-1 items-center border-0 bg-transparent p-0 text-start text-inherit outline-none after:absolute after:inset-0 focus-visible:outline-none";

// A combobox's field is read from the input in it, which also carries the read-only mark, and may
// hold chips that wrap onto more lines.
const COMBO_SURFACE = [
  "group/field relative inline-flex min-w-0 items-center",
  "has-[input[readonly]]:bg-transparent has-[input[readonly]]:hover:bg-transparent",
].join(" ");
const INPUT =
  "ok-text h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-inherit outline-none placeholder:text-muted-foreground focus-visible:outline-none";

// A chip is a fill step over the field's (two steps deep), one more under a field that is hovered.
const CHIP = [
  CHIP_BOX,
  "inline-flex max-w-full min-w-0 shrink-0 items-center gap-(--ok-chip-edge) bg-(--ok-fill-3) ps-(--ok-select-chip-px) pe-(--ok-chip-edge) text-foreground",
  "group-hover/field:bg-(--ok-fill-4) data-disabled:opacity-(--ok-disabled-opacity)",
].join(" ");
const CHIP_REMOVE =
  "ok-press ok-hover inline-flex shrink-0 items-center justify-center text-muted-foreground hover:text-foreground";

const VALUE = "min-w-0 flex-1 truncate data-placeholder:text-muted-foreground";

// On a sheet, a touch screen, a row is a touch target.
const SHEET_ROW = "group-data-[presentation=sheet]/popup:min-h-(--ok-hit-min)";

type SelectProps<T = string, Multiple extends boolean | undefined = false> = SelectPrimitiveProps<
  T,
  Multiple
> & {
  /** The height of the field and the size of the rows, from the control tokens, level with a Button and an Input. */
  size?: SelectSize;
  /** The field fills the width of its container. It is `15rem` wide otherwise. */
  fullWidth?: boolean;
  /** Marks the choice wrong: the fill turns red and the field shakes once. A Field sets it for you. */
  invalid?: boolean;
  /** The fill takes the color of success. */
  success?: boolean;
  /** A spinner at the end, while the options or the choice are being checked. */
  loading?: boolean;
  /** A button that empties the choice, shown while something is chosen. */
  clearable?: boolean;
  /** How the field looks: `soft` (default), a fill with no edge, or `bare`, with no box. */
  variant?: SelectVariant;
  /** Shows the soft focus halo. Off by default for every variant, as on an `Input`. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
  focusLine?: boolean;
  /**
   * A field you type in, which filters the list. The choice is still the value, not the text: closing
   * without choosing puts the chosen label back. With `multiple` the choices are chips.
   */
  combobox?: boolean;
  /** Combobox: the text you typed becomes the value when it matches no option. */
  allowCustomValue?: boolean;
  /** Combobox: highlights the first match while typing, or with `"always"` also on opening. */
  autoHighlight?: boolean | "always" | "selected";
  /** Combobox with `multiple`: keeps the text after a choice, to choose several matches. */
  keepQuery?: boolean;
  /** Combobox with `multiple`: how many can be chosen before the others become unavailable. */
  maxSelected?: number;
  /** Combobox with `multiple`: chips that do not fit on one line collapse into a count. */
  collapseChips?: boolean;
  /**
   * The trigger grows into the list instead of opening it beside the field. One value from a known
   * list, given as `items` in the morph format: an option, a group `{ label, options }` or a
   * separator. `label` names the field.
   */
  morph?: boolean;
  /** Morph: the visible label, and the name of the trigger and of the list. */
  label?: string;
  /** Morph: keeps the label for assistive technology only. */
  hideLabel?: boolean;
  /** Morph: a search field in the header. `"auto"` turns it on above eight options. */
  searchable?: boolean | "auto";
  /** Morph: the search field's placeholder and name. */
  searchPlaceholder?: string;
  /** Morph: the width of the open surface in pixels. */
  panelWidth?: number;
  /** Morph: the tallest the list gets before it scrolls, in pixels. */
  maxListHeight?: number;
  /** Morph: which edge of the trigger stays put while the surface grows. */
  align?: "start" | "end";
  /** Morph: the trigger is as wide as its label, like a pill. */
  fit?: boolean;
  /** Morph: on the trigger's box. */
  className?: string;
  /** Morph: what the list says when the search finds nothing. */
  emptyLabel?: React.ReactNode;
};

/**
 * Picks one value, or several with `multiple`, from a list in a popup. The options come from
 * `items`, or from the `SelectItem` parts in `SelectContent`. It opens below the field, or as a
 * sheet from the bottom of a small touch screen. Put a `SelectTrigger` and a `SelectContent` in it.
 * With `morph`, the trigger grows into the list instead.
 */
function Select(props: MorphSelectProps & { morph: true }): React.ReactElement;
function Select<T = string, Multiple extends boolean | undefined = false>(
  props: SelectProps<T, Multiple>,
): React.ReactElement;
function Select<T = string, Multiple extends boolean | undefined = false>(
  props: SelectProps<T, Multiple> | (MorphSelectProps & { morph: true }),
) {
  const {
    size = "default",
    fullWidth = false,
    invalid = false,
    success = false,
    loading = false,
    clearable = false,
    variant: ownVariant,
    focusRing: ownRing,
    focusLine = false,
    combobox = false,
    collapseChips = false,
    morph = false,
    label,
    hideLabel,
    searchable,
    searchPlaceholder,
    panelWidth,
    maxListHeight,
    align,
    fit,
    className,
    emptyLabel,
    placeholder,
    presentation = "auto",
    announcement,
    items,
    disabled = false,
    readOnly = false,
    children,
    onOpenChange,
    onValueChange,
    ...options
  } = props as SelectProps<T, Multiple>;
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const [shell, setShell] = React.useState<HTMLElement | null>(null);
  const multiple = Boolean((options as { multiple?: boolean }).multiple);
  const said = React.useCallback(
    (change: ListAnnouncement) =>
      change.type === "removed"
        ? messages.selectRemoved.replace("{label}", change.label)
        : change.loading
          ? messages.loading
          : change.count === 0
            ? messages.noResults
            : messages.resultsCount.replace("{n}", String(change.count)),
    [messages],
  );
  const state = React.useMemo<SelectState>(
    () => ({
      variant,
      focusRing,
      focusLine,
      combobox,
      multiple,
      collapseChips,
      size,
      fullWidth,
      invalid,
      success,
      loading,
      clearable,
      disabled,
      readOnly,
      items: items as ListData<unknown> | undefined,
      placeholder: placeholder ?? messages.selectPlaceholder,
      shell,
      setShell,
    }),
    [
      variant,
      focusRing,
      focusLine,
      combobox,
      multiple,
      collapseChips,
      size,
      fullWidth,
      invalid,
      success,
      loading,
      clearable,
      disabled,
      readOnly,
      items,
      placeholder,
      messages.selectPlaceholder,
      shell,
    ],
  );
  // The list opens and closes, and a choice is made, with a sound if the page has a provider.
  const handleOpenChange = useOpenFeedback(onOpenChange);
  const handleValueChange = useSelectFeedback(
    onValueChange as ((...args: unknown[]) => unknown) | undefined,
  );
  if (morph) {
    return (
      <React.Suspense fallback={null}>
        <MorphSelect
          label={label ?? ""}
          hideLabel={hideLabel}
          items={(items ?? []) as MorphSelectProps["items"]}
          value={options.value as MorphSelectProps["value"]}
          defaultValue={options.defaultValue as MorphSelectProps["defaultValue"]}
          onValueChange={onValueChange as MorphSelectProps["onValueChange"]}
          open={options.open as boolean | undefined}
          defaultOpen={options.defaultOpen as boolean | undefined}
          onOpenChange={onOpenChange as MorphSelectProps["onOpenChange"]}
          placeholder={placeholder}
          searchable={searchable}
          searchPlaceholder={searchPlaceholder}
          panelWidth={panelWidth}
          maxListHeight={maxListHeight}
          align={align}
          name={options.name as string | undefined}
          required={options.required as boolean | undefined}
          disabled={disabled}
          readOnly={readOnly}
          invalid={invalid}
          loading={loading}
          size={size}
          variant={ownVariant}
          focusRing={ownRing}
          focusLine={focusLine}
          fullWidth={fullWidth}
          fit={fit}
          className={className}
          emptyLabel={emptyLabel}
        />
      </React.Suspense>
    );
  }
  const rest = {
    ...options,
    onOpenChange: handleOpenChange,
    onValueChange: handleValueChange,
    items,
    disabled,
    readOnly,
    // A combobox puts the placeholder on its input.
    ...(combobox ? {} : { placeholder: placeholder ?? messages.selectPlaceholder }),
    presentation,
    announcement: announcement ?? said,
  };
  const Root = partsOf(combobox).Root as unknown as LooseRoot;
  return (
    <SelectContext.Provider value={state}>
      <Root {...rest}>{children}</Root>
    </SelectContext.Provider>
  );
}

type SelectTriggerProps = Omit<
  React.ComponentProps<typeof SelectTriggerPrimitive>,
  "className" | "style"
> & {
  /** On the field's box, so a width or a margin lands where it should. */
  className?: string;
};

/**
 * The field: the box with the fill, holding the button that opens the list, the chosen value, the
 * spinner, the clear button and the arrow. With no children it shows the chosen icon and value.
 * Name it with a `SelectLabel`, a Field label, or `aria-label`.
 */
function SelectTrigger({ className, children, ...props }: SelectTriggerProps) {
  const {
    variant,
    focusRing,
    focusLine,
    combobox,
    multiple,
    collapseChips,
    size,
    fullWidth,
    invalid,
    success,
    loading,
    clearable,
    disabled,
    readOnly,
    placeholder,
    setShell,
  } = useSelectState();
  const messages = useMessages();
  const P = partsOf(combobox);
  const chips = combobox && multiple;
  const step = fieldStep(size);
  const { height, px, gap, text } = controlSize(step);
  const chip = chipSize(step);
  const button = buttonVariants({ variant: "ghost", size: INNER_BUTTON[step] });
  const end = (
    <span
      className={cn(
        "pointer-events-none relative z-10 flex shrink-0 items-center gap-(--ok-space-stack-xs)",
        // A field of chips wraps, so its end parts stay level with the first row.
        chips ? cn("self-start", chip.height) : "self-center",
        combobox && variant === "soft" && END_ROOM,
      )}
    >
      {loading ? (
        <Loader aria-hidden size="sm" className="[--ok-loader-size:var(--ok-select-icon)]" />
      ) : null}
      {clearable && !disabled && !readOnly ? (
        <P.Clear
          aria-label={messages.clearSelection}
          className={cn(button, "pointer-events-auto text-muted-foreground hover:text-foreground")}
        >
          <Icon icon={CloseIcon} />
        </P.Clear>
      ) : null}
      {combobox ? (
        <ComboboxTrigger
          aria-label={messages.showOptions}
          className={cn(button, "pointer-events-auto text-muted-foreground hover:text-foreground")}
        >
          <Icon
            icon={ChevronDownIcon}
            aria-hidden="true"
            className="size-(--ok-select-icon) transition-transform duration-(--ok-dur-hover) group-has-[[data-open]]/field:rotate-180"
          />
        </ComboboxTrigger>
      ) : (
        <Icon
          icon={ChevronDownIcon}
          aria-hidden="true"
          className="pointer-events-none size-(--ok-select-icon) text-muted-foreground transition-transform duration-(--ok-dur-hover) group-has-[[data-open]]/field:rotate-180"
        />
      )}
    </span>
  );
  if (!combobox) {
    return (
      <div
        ref={setShell}
        data-slot="select-field"
        data-variant={variant}
        className={cn(
          GROUP_BOX[variant],
          SURFACE,
          TOKENS[step],
          height,
          gap,
          text,
          // A bare field has no side padding: the halo gives it a box, and its focus mark its padding.
          variant === "soft" && px,
          fieldFocus("within", variant, { focusRing, focusLine }),
          fullWidth ? "w-full" : "w-60",
          className,
        )}
      >
        <SelectTriggerPrimitive
          aria-invalid={invalid || undefined}
          data-valid={success && !invalid ? "" : undefined}
          className={cn(TRIGGER, gap)}
          {...props}
        >
          {children ?? (
            <>
              <SelectValueIcon />
              <SelectValue />
            </>
          )}
        </SelectTriggerPrimitive>
        {end}
      </div>
    );
  }
  const input = (
    <ComboboxInput
      aria-invalid={invalid || undefined}
      data-valid={success && !invalid ? "" : undefined}
      placeholder={placeholder}
      className={cn(
        INPUT,
        // One row of chips is the control's height, and its input is as high as a chip, so it is
        // level with them. The first input, with no chip before it, starts where a soft field's text does.
        chips && cn(chip.height, "min-w-16"),
        chips && variant === "soft" && "first:ps-[calc(var(--ok-select-px)-var(--ok-chip-room))]",
      )}
      {...(props as Record<string, unknown>)}
    />
  );
  return (
    <div
      ref={setShell}
      data-slot="select-field"
      data-variant={variant}
      // A press on the padding or the chips goes to the input, as on any text field.
      onPointerDown={(event) => {
        const field = event.currentTarget;
        if (event.target === field || (chips && event.target === field.firstElementChild)) {
          event.preventDefault();
          field.querySelector("input")?.focus();
        }
      }}
      className={cn(
        GROUP_BOX[variant],
        COMBO_SURFACE,
        TOKENS[step],
        gap,
        text,
        // One row of chips is exactly the control's height: the room above and below them is the
        // chip's, and more rows keep the same gap.
        chips
          ? cn(
              "h-auto min-h-(--ok-select-field) items-start [--ok-select-chip-px:calc(var(--ok-chip-room)*2)]",
              variant === "soft" ? "p-(--ok-chip-room)" : "py-(--ok-chip-room)",
            )
          : height,
        !chips && variant === "soft" && px,
        fieldFocus("within", variant, { focusRing, focusLine }),
        fullWidth ? "w-full" : "w-60",
        className,
      )}
    >
      {chips ? (
        <ComboboxChips
          className={cn(
            "flex min-w-0 flex-1 items-center gap-(--ok-chip-room)",
            collapseChips ? "flex-nowrap overflow-hidden" : "flex-wrap",
          )}
        >
          <ComboboxValue>
            {(value: { value: unknown; labels: string[] }) =>
              (Array.isArray(value.value) ? value.value : []).map((item, index) => (
                <ComboboxChip
                  key={`${value.labels[index]}-${index}`}
                  value={item}
                  className={cn(CHIP, chip.height, chip.text)}
                >
                  <span className="ok-text truncate">{value.labels[index]}</span>
                  {disabled || readOnly ? null : (
                    <ComboboxChipRemove
                      aria-label={messages.removeChip.replace("{label}", value.labels[index] ?? "")}
                      className={cn(CHIP_REMOVE, CHIP_REMOVE_BOX, chip.remove)}
                    >
                      <Icon icon={CloseIcon} className="size-(--ok-control-xs-icon)" />
                    </ComboboxChipRemove>
                  )}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          {collapseChips ? (
            <ComboboxChipsOverflow className={cn("shrink-0 text-muted-foreground", chip.text)}>
              {(state: { count: number }) =>
                messages.selectedMore.replace("{n}", String(state.count))
              }
            </ComboboxChipsOverflow>
          ) : null}
          {input}
        </ComboboxChips>
      ) : (
        <>
          <ComboboxValueIcon className="inline-flex shrink-0" />
          {input}
        </>
      )}
      {end}
    </div>
  );
}

type SelectValueProps = Omit<React.ComponentProps<typeof SelectValuePrimitive>, "className"> & {
  className?: string;
};

/**
 * The chosen item's label, or the placeholder in the muted color. With `multiple` it names up to
 * `maxLabels` choices (two by default) and says how many more.
 */
function SelectValue({
  className,
  maxLabels = 2,
  getMoreLabel,
  children,
  placeholder,
  ...props
}: SelectValueProps) {
  const messages = useMessages();
  const state = useSelectState();
  const empty = placeholder ?? state.placeholder;
  if (state.combobox) {
    // The input shows the choice, so this is only for text of your own made from it.
    return (
      <ComboboxValue
        maxLabels={maxLabels}
        getMoreLabel={
          getMoreLabel ?? ((count) => messages.selectedMore.replace("{n}", String(count)))
        }
      >
        {children as React.ReactNode}
      </ComboboxValue>
    );
  }
  return (
    <SelectValuePrimitive
      maxLabels={maxLabels}
      getMoreLabel={
        getMoreLabel ?? ((count) => messages.selectedMore.replace("{n}", String(count)))
      }
      className={cn(VALUE, className)}
      placeholder={empty}
      {...props}
    >
      {children ??
        // Node writes bidi isolates around a list in Arabic that browsers leave out, which fails
        // hydration; they add nothing to a label that sits alone in its own box.
        ((value: { label: string; placeholder: boolean }) =>
          value.placeholder ? empty : value.label.replace(/[\u2066-\u2069]/g, ""))}
    </SelectValuePrimitive>
  );
}

/** The icon of the chosen item, before the value in the trigger. */
function SelectValueIcon({
  className,
  ...props
}: React.ComponentProps<typeof SelectValueIconPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return <P.ValueIcon className={cn("inline-flex shrink-0", className)} {...props} />;
}

/** A visible label for the trigger. Inside a Field, use its label instead. */
function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectLabelPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return (
    <P.Label
      className={cn("ok-text text-sm leading-none font-medium select-none", className)}
      {...props}
    />
  );
}

type SelectContentProps = React.ComponentProps<typeof SelectContentPrimitive> & {
  /** A search field above the options that filters them. A string names it. */
  search?: boolean | string;
  /** What shows when the search matches nothing. */
  emptyLabel?: React.ReactNode;
  /** Arrows at the top and bottom that scroll the list while the pointer rests on them. */
  scrollArrows?: boolean;
};

/**
 * The popup with the options, opened against the field. Put `SelectItem`s in it, or leave it empty
 * to show the select's `items`. `search` adds a field that filters them, and `scrollArrows` adds
 * arrows for a long list. It is an overlay, the same surface as a Popover whatever the field's look.
 */
function SelectContent({
  className,
  children,
  search,
  emptyLabel,
  scrollArrows,
  anchor,
  sideOffset = 6,
  align = "start",
  collisionPadding = 8,
  ...props
}: SelectContentProps) {
  const { shell, items, combobox, size } = useSelectState();
  const step = fieldStep(size);
  const messages = useMessages();
  const P = partsOf(combobox);
  // A combobox types in its field, so the popup has no search row, and it has no scroll arrows.
  const searching = Boolean(search) && !combobox;
  const arrows = Boolean(scrollArrows) && !combobox;
  const listed = combobox || searching || arrows;
  // Items from the root are drawn from the list's own state while it is a list, so what it shows
  // follows the search, `emptyItems` and a loader.
  const body = (children ??
    (items
      ? listed
        ? (state: { items: ListData<unknown> }) => renderItems(state.items)
        : renderItems(items)
      : null)) as React.ReactNode;
  const label = typeof search === "string" ? search : messages.search;
  const bundle = controlSize(step);
  return (
    <P.Content
      anchor={anchor ?? shell ?? undefined}
      sideOffset={sideOffset}
      align={align}
      collisionPadding={collisionPadding}
      className={cn(
        LIST_SURFACE,
        "min-w-(--anchor-width)",
        listed
          ? "flex flex-col overflow-hidden p-0"
          : cn("overflow-y-auto overscroll-contain", LIST_BODY),
        className as string | undefined,
      )}
      {...(combobox ? omitSelectOnly(props) : props)}
    >
      {searching ? (
        // The search row is a control's height, set off by a divider, with no box of its own.
        <div
          className={cn(
            "flex shrink-0 items-center border-b border-border text-muted-foreground",
            bundle.height,
            bundle.px,
            bundle.gap,
            bundle.icon,
          )}
        >
          <Icon icon={SearchIcon} />
          <SelectInput aria-label={label} placeholder={label} />
        </div>
      ) : null}
      {searching || combobox ? (
        <SelectEmpty>
          {(state) =>
            state.empty
              ? state.loading
                ? messages.loading
                : (emptyLabel ?? messages.noResults)
              : null
          }
        </SelectEmpty>
      ) : null}
      {arrows ? <SelectScrollUpArrow /> : null}
      {listed ? (
        <P.List className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", LIST_BODY)}>
          {body}
        </P.List>
      ) : (
        body
      )}
      {arrows ? <SelectScrollDownArrow /> : null}
    </P.Content>
  );
}

// What only a select has: the chosen item can sit over the field.
function omitSelectOnly<T extends object>(props: T): T {
  const { alignItemWithTrigger: _ignored, ...rest } = props as T & {
    alignItemWithTrigger?: boolean;
  };
  return rest as T;
}

type SelectItemProps<T = string> = Omit<
  React.ComponentProps<typeof SelectItemPrimitive<T>>,
  "className"
> & { className?: string };

/**
 * An option. Text is shown with what the search matched in bold, and a check marks it while it is
 * chosen. Put a `SelectItemIcon` before the text for an icon.
 */
function SelectItem<T = string>({ className, children, ...props }: SelectItemProps<T>) {
  const { combobox } = useSelectState();
  const row = useRow();
  const P = partsOf(combobox);
  return (
    <P.Item<T>
      className={cn(
        LIST_ROW,
        SHEET_ROW,
        row.height,
        row.px,
        row.gap,
        row.text,
        row.icon,
        className,
      )}
      {...(props as SelectItemProps<T>)}
    >
      {typeof children === "string" ? (
        <P.ItemText className="min-w-0 flex-1 truncate [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-inherit">
          {children}
        </P.ItemText>
      ) : (
        (children as React.ReactNode)
      )}
      <P.ItemIndicator className="ms-auto inline-flex shrink-0">
        <Icon icon={CheckIcon} />
      </P.ItemIndicator>
    </P.Item>
  );
}

/** An icon in an item. It is skipped by the name, by typeahead and by the search. */
function SelectItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemIconPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return (
    <P.ItemIcon
      className={cn("inline-flex shrink-0 text-muted-foreground", className)}
      {...props}
    />
  );
}

/** A group of items, hidden while none of them shows. Name it with a `SelectGroupLabel`. */
function SelectGroup(props: React.ComponentProps<typeof SelectGroupPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return <P.Group {...props} />;
}

function SelectGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroupLabelPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  const { px } = useRow();
  return (
    <P.GroupLabel
      className={cn(
        "ok-text py-(--ok-space-stack-xs) font-medium text-muted-foreground",
        px,
        controlSize("xs").text,
        className,
      )}
      {...props}
    />
  );
}

/** A line between items or groups. It is not an option and screen readers skip it. */
function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectSeparatorPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return (
    <P.Separator
      className={cn("my-(--ok-space-stack-xs) h-px bg-(--ok-fill-2)", className)}
      {...props}
    />
  );
}

/** A row of a multiple select that chooses every enabled item, or the ones in its group. */
function SelectSelectAll({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectSelectAllPrimitive>) {
  const { combobox } = useSelectState();
  const row = useRow();
  const messages = useMessages();
  const P = partsOf(combobox);
  return (
    <P.SelectAll
      className={cn(
        LIST_ROW,
        SHEET_ROW,
        row.height,
        row.px,
        row.gap,
        row.text,
        row.icon,
        className as string | undefined,
      )}
      {...props}
    >
      {children ??
        ((state) => (
          <>
            <span className="min-w-0 flex-1 truncate">{messages.selectAll}</span>
            {state.checked ? <Icon icon={CheckIcon} className="shrink-0" /> : null}
            {state.indeterminate ? <Icon icon={MinusIcon} className="shrink-0" /> : null}
          </>
        ))}
    </P.SelectAll>
  );
}

/** A button beside the field that empties the choice. `clearable` on `Select` adds one inside. */
function SelectClear({ className, ...props }: React.ComponentProps<typeof SelectClearPrimitive>) {
  const messages = useMessages();
  const { combobox, size } = useSelectState();
  const P = partsOf(combobox);
  return (
    <P.Clear
      aria-label={messages.clearSelection}
      className={cn(
        buttonVariants({ variant: "ghost", size: BESIDE_BUTTON[fieldStep(size)] }),
        "text-muted-foreground hover:text-foreground",
        className,
      )}
      {...props}
    >
      <Icon icon={CloseIcon} />
    </P.Clear>
  );
}

/** The search field inside `SelectContent`, for a layout `search` does not cover. */
function SelectInput({ className, ...props }: React.ComponentProps<typeof SelectInputPrimitive>) {
  const { combobox, size } = useSelectState();
  const P = partsOf(combobox);
  return (
    <P.Input
      className={cn(
        "ok-text h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-foreground outline-none placeholder:text-muted-foreground",
        controlSize(fieldStep(size)).text,
        className,
      )}
      {...props}
    />
  );
}

function SelectEmpty({ className, ...props }: React.ComponentProps<typeof SelectEmptyPrimitive>) {
  const { combobox, size } = useSelectState();
  const P = partsOf(combobox);
  return (
    <P.Empty
      className={cn(
        "ok-text px-(--ok-space-inset-xs) py-(--ok-space-inset-md) text-center text-muted-foreground empty:hidden",
        controlSize(fieldStep(size)).text,
        className,
      )}
      {...props}
    />
  );
}

// The arrows that scroll a long list are rows of the list: as high as one, with its icon.
const ARROW_ROW =
  "flex shrink-0 cursor-default items-center justify-center text-muted-foreground data-hidden:hidden";

function SelectScrollUpArrow({
  className,
  ...props
}: React.ComponentProps<typeof SelectScrollUpArrowPrimitive>) {
  const row = useRow();
  if (useSelectState().combobox) return null;
  return (
    <SelectScrollUpArrowPrimitive
      className={cn(ARROW_ROW, row.height, row.icon, className)}
      {...props}
    >
      <Icon icon={ChevronUpIcon} />
    </SelectScrollUpArrowPrimitive>
  );
}

function SelectScrollDownArrow({
  className,
  ...props
}: React.ComponentProps<typeof SelectScrollDownArrowPrimitive>) {
  const row = useRow();
  if (useSelectState().combobox) return null;
  return (
    <SelectScrollDownArrowPrimitive
      className={cn(ARROW_ROW, row.height, row.icon, className)}
      {...props}
    >
      <Icon icon={ChevronDownIcon} />
    </SelectScrollDownArrowPrimitive>
  );
}

/** An arrow on the edge of the popup that points at the field, on the overlay's surface. */
function SelectArrow({ className, ...props }: React.ComponentProps<typeof SelectArrowPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return (
    <P.Arrow
      className={cn(
        "size-2 rotate-45 bg-(--ok-surface-float) contrast-more:border contrast-more:border-(--border-strong)",
        className,
      )}
      {...props}
    />
  );
}

/** The listbox in the popup, for a layout `SelectContent` does not build. */
function SelectList(props: React.ComponentProps<typeof SelectListPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return <P.List {...props} />;
}

/** A live region for loading and result counts. Its content is yours. */
function SelectStatus(props: React.ComponentProps<typeof SelectStatusPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return <P.Status {...props} />;
}

type SelectCreateProps = Omit<React.ComponentProps<typeof ComboboxCreate>, "className"> & {
  className?: string;
};

/**
 * Combobox only: an option that offers the typed text as a new item while it matches no label
 * exactly. `onCreate` saves it (return a promise to show it pending); it does not choose the item,
 * so add the item and select it once it is saved.
 */
function SelectCreate({ className, children, ...props }: SelectCreateProps) {
  const row = useRow();
  const messages = useMessages();
  return (
    <ComboboxCreate
      className={cn(
        LIST_ROW,
        SHEET_ROW,
        row.height,
        row.px,
        row.gap,
        row.text,
        row.icon,
        "data-pending:opacity-(--ok-disabled-opacity)",
        className,
      )}
      {...props}
    >
      {children ??
        ((state: { query: string }) => (
          <>
            <Icon icon={AddIcon} className="shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">
              {messages.createOption.replace("{query}", state.query)}
            </span>
          </>
        ))}
    </ComboboxCreate>
  );
}

/** Renders a list given as data with the styled parts: items, groups and separators. */
function renderItems(items: ListData<unknown>): React.ReactNode {
  return items.map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <SelectItem key={entry} value={entry} label={entry}>
          {entry}
        </SelectItem>
      );
    }
    if ("type" in entry) {
      if (entry.type === "separator") return <SelectSeparator key={`separator-${index}`} />;
      return (
        <SelectGroup key={`group-${index}`}>
          {entry.label ? <SelectGroupLabel>{entry.label}</SelectGroupLabel> : null}
          {renderItems(entry.items as ListData<unknown>)}
        </SelectGroup>
      );
    }
    return (
      <SelectItem
        key={String(entry.value)}
        value={entry.value}
        label={entry.label}
        disabled={entry.disabled}
      >
        {entry.label}
      </SelectItem>
    );
  });
}

export {
  Select,
  SelectArrow,
  SelectClear,
  SelectContent,
  SelectCreate,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemIcon,
  SelectLabel,
  SelectList,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectSelectAll,
  SelectSeparator,
  SelectStatus,
  SelectTrigger,
  SelectValue,
  SelectValueIcon,
  createComboboxController,
  createSelectController,
};
export type {
  ListData,
  SelectVariant,
  SelectContentProps,
  SelectCreateProps,
  SelectItemProps,
  SelectProps,
  SelectSize,
  SelectTriggerProps,
};
