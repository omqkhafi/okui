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

import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { COMBOBOX_BARE, fieldLook, LIT_EDGE, POPUP_LOOK } from "@/lib/okui/look-maps";
import { useMessages } from "@/hooks/okui/use-messages";
import { fieldFocus, GROUP_SURFACE } from "@/lib/okui/control";
import { FIELD_BUTTON, FIELD_SIZE, type FieldSize } from "@/lib/okui/date-field";
import { useOpenFeedback, useSelectFeedback } from "@/lib/okui/feedback";
import { AddIcon } from "@/lib/okui/icons/add";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ChevronUpIcon } from "@/lib/okui/icons/chevron-up";
import { CloseIcon } from "@/lib/okui/icons/close";
import { MinusIcon } from "@/lib/okui/icons/minus";
import { SearchIcon } from "@/lib/okui/icons/search";
import { endButtonsMargin, squareButtonStyle } from "@/lib/okui/inset";
import { cn } from "@/lib/utils";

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

type SelectVariant = "outline" | "soft" | "bare";

// `outline` is the edge and the light fill every field has. `soft` has no edge, only a filled
// background, and the red edge still comes back when it is invalid. `bare` is the text and the arrow
// with no box, for a container that draws its own.
// Written out in full: Tailwind finds classes by reading the source.
const FILLED_SOFT = [
  "has-[[data-slot=select-trigger]:not([data-placeholder])]:bg-muted",
  "has-[input:not(:placeholder-shown)]:bg-muted",
  "has-[[data-slot=combobox-chip]]:bg-muted",
  "has-[[data-filled]]:bg-muted",
].join(" ");
const FILLED_BARE = [
  "has-[[data-slot=select-trigger]:not([data-placeholder])]:bg-transparent",
  "has-[input:not(:placeholder-shown)]:bg-transparent",
  "has-[[data-slot=combobox-chip]]:bg-transparent",
  "has-[[data-filled]]:bg-transparent",
].join(" ");
const VARIANT: Record<SelectVariant, string> = {
  ...fieldLook({ soft: FILLED_SOFT }),
  // `COMBOBOX_BARE` keeps a clear edge; a bare field has none at all, so its width is 0.
  bare: `${COMBOBOX_BARE} border-0 ${FILLED_BARE} has-[[aria-invalid=true],[data-invalid]]:text-destructive`,
};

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
  size: FieldSize;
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

// The field: the edge, the fill and the ring of every field, read from the trigger inside it. The
// trigger takes none of its own, and a press anywhere in the box reaches it (see TRIGGER).
const SURFACE = [
  GROUP_SURFACE,
  "group/field relative inline-flex min-w-0 items-center gap-2",
  "has-[[data-slot=select-trigger]:not([data-placeholder])]:bg-input/50",
  "has-[[aria-readonly=true]]:bg-transparent",
  "has-[[data-slot=select-trigger]:disabled]:opacity-50 has-[[data-slot=select-trigger]:disabled]:pointer-events-none",
].join(" ");

// The button spans the box: its ::after covers the whole field, so a press on the arrow or the
// padding opens the list. The clear button sits above it.
const TRIGGER =
  "ok-text flex h-full min-w-0 flex-1 items-center gap-2 border-0 bg-transparent p-0 text-start font-[inherit] text-inherit outline-none after:absolute after:inset-0 after:content-[''] focus-visible:outline-none";

// A combobox's field is read from the input in it, which also carries the filled and read-only
// marks, and may hold chips that wrap onto more lines.
const COMBO_SURFACE = [
  GROUP_SURFACE,
  "group/field relative inline-flex min-w-0 items-center gap-2",
  "has-[input:not(:placeholder-shown)]:bg-input/50",
  "has-[[readonly]]:bg-transparent",
].join(" ");
const INPUT =
  "ok-text h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none placeholder:text-muted-foreground focus-visible:outline-none";
const CHIP =
  "inline-flex h-6 max-w-full min-w-0 shrink-0 items-center gap-1 rounded-(--ok-radius-control-sm) bg-muted ps-2 pe-0.5 text-xs text-foreground data-disabled:opacity-60";
const CHIP_REMOVE =
  "ok-press inline-flex size-5 shrink-0 items-center justify-center rounded-(--ok-radius-control-xs) text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground";

const VALUE = "min-w-0 flex-1 truncate data-placeholder:text-muted-foreground";

// The popup is a surface like the other popups: it grows out of the field over --ok-dur-popover.
// As a sheet it is as wide as the screen with its top corners rounded.
const POPUP = [
  "group/popup ok-popup ok-text pointer-events-auto m-0 max-h-(--available-height) min-w-(--anchor-width) max-w-[calc(100vw-1rem)] rounded-(--ok-radius-surface) border border-(--ok-edge) bg-popover text-popover-foreground shadow-md whitespace-normal [--ok-edge:var(--border-strong,var(--border))]",
  "data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[env(safe-area-inset-bottom)] data-[presentation=sheet]:shadow-none",
].join(" ");

const ITEM_SIZE: Record<FieldSize, string> = {
  xs: "min-h-7 text-xs",
  sm: "min-h-8 text-sm",
  default: "min-h-8 text-sm",
  lg: "min-h-9 text-sm",
  xl: "min-h-10 text-base",
  "2xl": "min-h-12 text-lg",
};

const ROW =
  "relative flex cursor-default items-center gap-2 rounded-(--ok-radius-control-sm) px-2.5 py-1.5 text-start select-none group-data-[presentation=sheet]/popup:min-h-11";

type SelectProps<T = string, Multiple extends boolean | undefined = false> = SelectPrimitiveProps<
  T,
  Multiple
> & {
  /** The height of the field and the size of the rows, from the control tokens. */
  size?: FieldSize;
  /** The field fills the width of its container. It is `15rem` wide otherwise. */
  fullWidth?: boolean;
  /** Marks the choice wrong: the edge turns red and the field shakes once. A Field sets it for you. */
  invalid?: boolean;
  /** The edge takes the color of success. */
  success?: boolean;
  /** A spinner at the end, while the options or the choice are being checked. */
  loading?: boolean;
  /** A button that empties the choice, shown while something is chosen. */
  clearable?: boolean;
  /** How the field looks: `outline`, `soft` (default) with a fill and no edge, or `bare` with no box. */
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
};

/**
 * Picks one value, or several with `multiple`, from a list in a popup. The options come from
 * `items`, or from the `SelectItem` parts in `SelectContent`. It opens below the field, or as a
 * sheet from the bottom of a small touch screen. Put a `SelectTrigger` and a `SelectContent` in it.
 */
function Select<T = string, Multiple extends boolean | undefined = false>({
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
}: SelectProps<T, Multiple>) {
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
 * The field: the box with the edge, holding the button that opens the list, the chosen value, the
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
  const end = (
    <span
      className="pointer-events-none relative z-10 flex shrink-0 items-center gap-1 self-center"
      style={clearable ? endButtonsMargin(size) : undefined}
    >
      {loading ? <Loader aria-hidden size="sm" className="[--ok-loader-size:1rem]" /> : null}
      {clearable && !disabled && !readOnly ? (
        <P.Clear
          aria-label={messages.clearSelection}
          style={squareButtonStyle(size)}
          className={FIELD_BUTTON}
        >
          <Icon icon={CloseIcon} className="size-3.5" />
        </P.Clear>
      ) : null}
      {combobox ? (
        <ComboboxTrigger
          aria-label={messages.showOptions}
          className="pointer-events-auto inline-flex shrink-0 items-center justify-center text-muted-foreground outline-none"
        >
          <Icon
            icon={ChevronDownIcon}
            aria-hidden="true"
            className="size-4 transition-transform duration-(--ok-dur-hover) group-has-[[data-open]]/field:rotate-180"
          />
        </ComboboxTrigger>
      ) : (
        <Icon
          icon={ChevronDownIcon}
          aria-hidden="true"
          className="pointer-events-none size-4 text-muted-foreground transition-transform duration-(--ok-dur-hover) group-has-[[data-open]]/field:rotate-180"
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
          SURFACE,
          FIELD_SIZE[size],
          VARIANT[variant],
          fieldFocus("within", variant, { focusRing, focusLine }),
          fullWidth ? "w-full" : "w-60",
          className,
        )}
      >
        <SelectTriggerPrimitive
          aria-invalid={invalid || undefined}
          data-valid={success && !invalid ? "" : undefined}
          className={TRIGGER}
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
      className={cn(INPUT, chips && "h-6 min-w-16")}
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
        COMBO_SURFACE,
        FIELD_SIZE[size],
        chips && "h-auto min-h-(--ok-control-md) items-start py-[3px]",
        chips && variant === "outline" && "has-[[data-slot=combobox-chip]]:bg-input/50",
        VARIANT[variant],
        fieldFocus("within", variant, { focusRing, focusLine }),
        fullWidth ? "w-full" : "w-60",
        className,
      )}
    >
      {chips ? (
        <ComboboxChips
          className={cn(
            "flex min-w-0 flex-1 items-center gap-1",
            collapseChips ? "flex-nowrap overflow-hidden" : "flex-wrap",
          )}
        >
          <ComboboxValue>
            {(value: { value: unknown; labels: string[] }) =>
              (Array.isArray(value.value) ? value.value : []).map((item, index) => (
                <ComboboxChip key={`${value.labels[index]}-${index}`} value={item} className={CHIP}>
                  <span className="truncate">{value.labels[index]}</span>
                  {disabled || readOnly ? null : (
                    <ComboboxChipRemove
                      aria-label={messages.removeChip.replace("{label}", value.labels[index] ?? "")}
                      className={CHIP_REMOVE}
                    >
                      <Icon icon={CloseIcon} className="size-3" />
                    </ComboboxChipRemove>
                  )}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          {collapseChips ? (
            <ComboboxChipsOverflow className="shrink-0 text-xs text-muted-foreground">
              {(state: { count: number }) =>
                messages.selectedMore.replace("{n}", String(state.count))
              }
            </ComboboxChipsOverflow>
          ) : null}
          {input}
        </ComboboxChips>
      ) : (
        <>
          <ComboboxValueIcon className="inline-flex shrink-0 [&_svg]:size-4" />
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
  return (
    <P.ValueIcon className={cn("inline-flex shrink-0 [&_svg]:size-4", className)} {...props} />
  );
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
  /** How the popup looks. It follows the select's `variant` unless you set it. */
  variant?: SelectVariant;
};

/**
 * The popup with the options, opened against the field. Put `SelectItem`s in it, or leave it empty
 * to show the select's `items`. `search` adds a field that filters them, and `scrollArrows` adds
 * arrows for a long list.
 */
function SelectContent({
  className,
  children,
  search,
  emptyLabel,
  scrollArrows,
  variant: own,
  anchor,
  sideOffset = 6,
  align = "start",
  collisionPadding = 8,
  ...props
}: SelectContentProps) {
  const { shell, items, combobox, variant: inherited } = useSelectState();
  const variant = own ?? inherited;
  const { depth } = useFieldLook({ variant });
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
  return (
    <P.Content
      anchor={anchor ?? shell ?? undefined}
      sideOffset={sideOffset}
      align={align}
      collisionPadding={collisionPadding}
      data-variant={variant}
      className={cn(
        POPUP,
        POPUP_LOOK[variant],
        depth && LIT_EDGE[variant],
        listed ? "flex flex-col overflow-hidden p-0" : "overflow-y-auto overscroll-contain p-1",
        className as string | undefined,
      )}
      {...(combobox ? omitSelectOnly(props) : props)}
    >
      {searching ? (
        <div className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-3 text-muted-foreground">
          <Icon icon={SearchIcon} className="size-4 shrink-0" />
          <SelectInput
            aria-label={label}
            placeholder={label}
            className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      ) : null}
      {searching || combobox ? (
        <SelectEmpty className="px-3 py-6 text-center text-sm text-muted-foreground empty:hidden">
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
        <P.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">{body}</P.List>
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
  const { size, combobox } = useSelectState();
  const P = partsOf(combobox);
  return (
    <P.Item<T>
      className={cn(
        ROW,
        ITEM_SIZE[size],
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground group-data-[variant=soft]/popup:data-highlighted:bg-foreground/10 group-data-[variant=soft]/popup:data-highlighted:text-foreground data-disabled:opacity-50",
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
      <P.ItemIndicator className="ms-auto inline-flex shrink-0 [&_svg]:size-4">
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
      className={cn("inline-flex shrink-0 text-muted-foreground [&_svg]:size-4", className)}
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
  return (
    <P.GroupLabel
      className={cn("ok-text px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className)}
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
  return <P.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

/** A row of a multiple select that chooses every enabled item, or the ones in its group. */
function SelectSelectAll({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectSelectAllPrimitive>) {
  const { size, combobox } = useSelectState();
  const messages = useMessages();
  const P = partsOf(combobox);
  return (
    <P.SelectAll
      className={cn(
        ROW,
        ITEM_SIZE[size],
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-50",
        className as string | undefined,
      )}
      {...props}
    >
      {children ??
        ((state) => (
          <>
            <span className="min-w-0 flex-1 truncate">{messages.selectAll}</span>
            {state.checked ? <Icon icon={CheckIcon} className="size-4 shrink-0" /> : null}
            {state.indeterminate ? <Icon icon={MinusIcon} className="size-4 shrink-0" /> : null}
          </>
        ))}
    </P.SelectAll>
  );
}

/** A button beside the field that empties the choice. `clearable` on `Select` adds one inside. */
function SelectClear({ className, ...props }: React.ComponentProps<typeof SelectClearPrimitive>) {
  const messages = useMessages();
  const P = partsOf(useSelectState().combobox);
  return (
    <P.Clear
      aria-label={messages.clearSelection}
      className={cn(FIELD_BUTTON, "size-7 rounded-(--ok-radius-control-sm)", className)}
      {...props}
    >
      <Icon icon={CloseIcon} className="size-3.5" />
    </P.Clear>
  );
}

/** The search field inside `SelectContent`, for a layout `search` does not cover. */
function SelectInput({ className, ...props }: React.ComponentProps<typeof SelectInputPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return (
    <P.Input
      className={cn(
        "h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function SelectEmpty({ className, ...props }: React.ComponentProps<typeof SelectEmptyPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return (
    <P.Empty
      className={cn("px-3 py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
      {...props}
    />
  );
}

const ARROW_ROW =
  "flex h-6 shrink-0 cursor-default items-center justify-center text-muted-foreground data-hidden:hidden [&_svg]:size-4";

function SelectScrollUpArrow({
  className,
  ...props
}: React.ComponentProps<typeof SelectScrollUpArrowPrimitive>) {
  if (useSelectState().combobox) return null;
  return (
    <SelectScrollUpArrowPrimitive className={cn(ARROW_ROW, className)} {...props}>
      <Icon icon={ChevronUpIcon} />
    </SelectScrollUpArrowPrimitive>
  );
}

function SelectScrollDownArrow({
  className,
  ...props
}: React.ComponentProps<typeof SelectScrollDownArrowPrimitive>) {
  if (useSelectState().combobox) return null;
  return (
    <SelectScrollDownArrowPrimitive className={cn(ARROW_ROW, className)} {...props}>
      <Icon icon={ChevronDownIcon} />
    </SelectScrollDownArrowPrimitive>
  );
}

/** An arrow on the edge of the popup that points at the field. */
function SelectArrow({ className, ...props }: React.ComponentProps<typeof SelectArrowPrimitive>) {
  const P = partsOf(useSelectState().combobox);
  return (
    <P.Arrow
      className={cn("size-2 rotate-45 border border-(--ok-edge) bg-popover", className)}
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
  const { size } = useSelectState();
  const messages = useMessages();
  return (
    <ComboboxCreate
      className={cn(
        ROW,
        ITEM_SIZE[size],
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-pending:opacity-60",
        className,
      )}
      {...props}
    >
      {children ??
        ((state: { query: string }) => (
          <>
            <Icon icon={AddIcon} className="size-4 shrink-0 text-muted-foreground" />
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
  SelectTriggerProps,
};
