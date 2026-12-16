// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  TriggerMenu as TriggerMenuPrimitive,
  TriggerMenuContent as TriggerMenuContentPrimitive,
  TriggerMenuEmpty as TriggerMenuEmptyPrimitive,
  TriggerMenuGroup as TriggerMenuGroupPrimitive,
  TriggerMenuGroupLabel as TriggerMenuGroupLabelPrimitive,
  TriggerMenuHint as TriggerMenuHintPrimitive,
  TriggerMenuInput as TriggerMenuInputPrimitive,
  TriggerMenuItem as TriggerMenuItemPrimitive,
  TriggerMenuItemIcon as TriggerMenuItemIconPrimitive,
  TriggerMenuList as TriggerMenuListPrimitive,
  TriggerMenuSeparator as TriggerMenuSeparatorPrimitive,
  TriggerMenuStatus as TriggerMenuStatusPrimitive,
  createTriggerMenuController,
  textFieldAdapter,
  type TextEditorAdapter,
  type TriggerDefinition,
  type TriggerMenuController,
  type TriggerMenuDataGroup,
  type TriggerMenuDataItem,
  type TriggerMenuProps as TriggerMenuPrimitiveProps,
  type TriggerMenuSelectDetails,
} from "@ui-sdk/react/trigger-menu";
import * as React from "react";

import { SourceIcon, type IconSource } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import { flatVariant, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { searchFilter } from "@/lib/okui/search";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

// What the root hands down: the look of the field and the size of the field and of the rows of the
// list, set once on the TriggerMenu. A part can still say otherwise for itself.
type Look = { variant?: FieldVariant; focusRing?: boolean; size?: Size };

const LookContext = React.createContext<Look>({});

// ---------------------------------------------------------------------------------------------
// The root.
// ---------------------------------------------------------------------------------------------

type TriggerMenuProps<T = string> = Omit<TriggerMenuPrimitiveProps<T>, "container"> & {
  /** The look of the field: `soft` (default) or `bare`. The list that opens from it is the overlay surface in either. */
  variant?: FieldVariant;
  /** Shows the soft focus halo while the field has the keyboard focus. Off by default. */
  focusRing?: boolean;
  /** The height of the field, and with it the height of the rows of the list: `xs` is a `sm` row (28px), `sm` to `md` a `default` row (32px), `lg` and up a `lg` row (36px). `default` unless set. */
  size?: Size;
  /** Renders the list into this element instead of in place. */
  container?: TriggerMenuPrimitiveProps<T>["container"];
};

// Whether one of the direct children is a part, so the root draws it only when it is missing.
function has(children: React.ReactNode, part: unknown): boolean {
  return React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === part,
  );
}

/**
 * Suggestions that open at the caret when someone types a trigger such as `@`, `/` or `#`, and
 * narrow as they type. Give it `triggers`, each with a `char` and its `items`, and put a
 * `TriggerMenuInput` in it: the field, the list and a status that screen readers hear are drawn
 * for you when you leave them out. Choosing a suggestion replaces the trigger and what was typed
 * after it, and focus never leaves the field.
 *
 * Suggestions are narrowed the way a Command narrows its commands, ignoring case, accents and
 * Arabic diacritics and folding the letters Arabic spells more than one way, unless a trigger has
 * a `filter` of its own.
 */
function TriggerMenu<T = string>({
  variant,
  focusRing,
  size,
  triggers,
  pendingAnnouncement,
  children,
  ...props
}: TriggerMenuProps<T>) {
  const messages = useMessages();
  const look = React.useMemo(() => ({ variant, focusRing, size }), [variant, focusRing, size]);
  const withFilter = React.useMemo(
    () =>
      triggers.map((trigger) =>
        "filter" in trigger ? trigger : ({ ...trigger, filter: searchFilter } as typeof trigger),
      ),
    [triggers],
  );
  return (
    <LookContext.Provider value={look}>
      <TriggerMenuPrimitive<T>
        triggers={withFilter}
        pendingAnnouncement={pendingAnnouncement ?? messages.triggerMenuPending}
        {...props}
      >
        {children ?? <TriggerMenuInput />}
        {has(children, TriggerMenuStatus) ? null : <TriggerMenuStatus />}
        {has(children, TriggerMenuContent) ? null : <TriggerMenuContent />}
      </TriggerMenuPrimitive>
    </LookContext.Provider>
  );
}

// ---------------------------------------------------------------------------------------------
// The field.
// ---------------------------------------------------------------------------------------------

type TriggerMenuInputProps = Omit<
  React.ComponentProps<typeof TriggerMenuInputPrimitive>,
  "className" | "render" | "size"
> & {
  className?: string;
  /**
   * Several lines that grow with the text, as a Textarea does. `false` is one line, as an Input
   * is: Enter then often submits a form, so pair it with `autoHighlight={false}` on the
   * TriggerMenu to make Enter choose only once an arrow key has highlighted a suggestion.
   */
  multiline?: boolean;
  /** The height. Taken from the TriggerMenu when omitted. */
  size?: Size;
  /** The look. Taken from the TriggerMenu, then from a `FieldLookProvider`, when omitted. */
  variant?: FieldVariant;
  /** Shows the soft focus halo. Taken from the TriggerMenu when omitted. Off by default. */
  focusRing?: boolean;
  /** Fills the width of its container. Omitted, it is `20rem` wide. */
  fullWidth?: boolean;
  /** Keeps the text reading as LTR, for code. See `Textarea`. */
  alwaysLeft?: boolean;
};

/**
 * The field people type in: a Textarea, or an Input with `multiline={false}`, so it takes the
 * same looks, sizes and states. A multi-line field is a textbox that points at the list with
 * `aria-controls`; a single line is a combobox with `aria-expanded`. Name it with a Field label,
 * an `aria-label` or `aria-labelledby`. Typing a trigger such as `@` opens the list at the caret,
 * Escape closes it and keeps the text, and `shortcut` (Control+Space) opens it again.
 */
function TriggerMenuInput({
  multiline = true,
  size: ownSize,
  variant: ownVariant,
  focusRing: ownRing,
  fullWidth,
  alwaysLeft,
  className,
  ...props
}: TriggerMenuInputProps) {
  const look = React.useContext(LookContext);
  const size = ownSize ?? look.size;
  const variant = ownVariant ?? look.variant;
  const focusRing = ownRing ?? look.focusRing;
  const field = multiline ? (
    <Textarea
      size={size}
      variant={flatVariant(variant)}
      focusRing={focusRing}
      fullWidth={fullWidth}
      alwaysLeft={alwaysLeft}
      className={className}
    />
  ) : (
    <Input
      size={size}
      variant={flatVariant(variant)}
      focusRing={focusRing}
      fullWidth={fullWidth}
      className={className}
    />
  );
  return <TriggerMenuInputPrimitive {...props} render={field} />;
}

// ---------------------------------------------------------------------------------------------
// The list.
// ---------------------------------------------------------------------------------------------

// Component tokens (rule 13), set on the list and read by its parts:
//
//   --ok-trigger-menu-row    the height of a row: a step of the row ladder (`--ok-row-sm`, `-md`, `-lg`), by the
//                  size of the field
//   --ok-trigger-menu-icon   the icon of a row: the icon of the control size beside it
//   --ok-trigger-menu-pad    the padding of the list, and so the space between its edge and a row (the inset a
//                  row's corner is taken from)
//   --ok-trigger-menu-px     the room at the start and the end of a row
//   --ok-trigger-menu-gap    the space between the parts of a row
//   --ok-trigger-menu-inset  where the text of a row begins when another row has an icon: a row, an icon and a
//                  gap in
//
// The box. It opens from the caret, so it has no width of its own: it is as wide as its widest
// suggestion between a minimum and a maximum. It is the overlay level of the layer rules: the float
// surface under exactly `shadow-lg`, the hairline of an overlay (`--ok-edge-overlay`, clear in light,
// a faint line of the text color in dark), the edge `ok-edge-contrast` gives back under more
// contrast, and the popup layer. A row's corner is the surface's minus the padding (`rounded-inner`).
// Foundation's `ok-popup` moves it over --ok-dur-menu, which is a fade alone under reduced motion.
const POPUP = [
  "group/popup ok-popup ok-text ok-edge-contrast z-(--ok-z-popup) m-0 min-w-48 max-w-[min(24rem,calc(100vw-1rem))] max-h-[min(var(--available-height),18rem)] overflow-y-auto overscroll-contain rounded-(--ok-radius-surface) border border-(--ok-edge-overlay) bg-(--ok-surface-float) p-(--ok-trigger-menu-pad) whitespace-normal text-popover-foreground shadow-lg outline-none",
  "[--ok-trigger-menu-pad:var(--ok-space-stack-xs)] [--ok-trigger-menu-px:var(--ok-space-inset-xs)] [--ok-trigger-menu-gap:var(--ok-space-stack-sm)] [--ok-trigger-menu-inset:calc(var(--ok-trigger-menu-px)+var(--ok-trigger-menu-icon)+var(--ok-trigger-menu-gap))] [--ok-radius-outer:var(--ok-radius-surface)] [--ok-inset:var(--ok-trigger-menu-pad)] [--ok-popup-duration:var(--ok-dur-menu)]",
].join(" ");

type TriggerMenuContentProps = Omit<
  React.ComponentProps<typeof TriggerMenuContentPrimitive>,
  "className"
> & {
  className?: string;
};

/**
 * The list that opens at the caret. It flips to the other side when it does not fit, and keeps
 * `collisionPadding` from the edges of the screen. `side`, `align`, `sideOffset` and
 * `alignOffset` place it, `anchor` positions it against another element, such as the whole field,
 * and `container` renders it somewhere else. Without children it draws the suggestions of the
 * trigger that opened it.
 */
function TriggerMenuContent({
  className,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  collisionPadding = 8,
  children,
  ...props
}: TriggerMenuContentProps) {
  const { size } = React.useContext(LookContext);
  return (
    <TriggerMenuContentPrimitive
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
      className={cn(POPUP, ROW_SIZE[size ?? "default"], className)}
    >
      {children ?? <TriggerMenuList />}
    </TriggerMenuContentPrimitive>
  );
}

type TriggerMenuListProps = Omit<
  React.ComponentProps<typeof TriggerMenuListPrimitive>,
  "className"
> & {
  className?: string;
};

/**
 * The listbox. Without children it draws the suggestions of the trigger that opened it, narrowed
 * by what was typed. A function receives the state, whose `items` are the visible data items, for
 * a list you lay out yourself. It fades while a loader fetches new suggestions.
 */
function TriggerMenuList({ className, children, ...props }: TriggerMenuListProps) {
  return (
    <TriggerMenuListPrimitive
      {...props}
      className={cn(
        "group/list outline-none transition-opacity duration-(--ok-dur-hover) ease-(--ok-ease-out) aria-busy:opacity-60",
        className,
      )}
    >
      {children ??
        ((state: { items: unknown }) => (
          <TriggerMenuItems items={state.items as TriggerMenuData} />
        ))}
    </TriggerMenuListPrimitive>
  );
}

// A row. The highlighted one is one step of fill (`--ok-fill-2`) and a disabled one dims; focus never
// moves into the list, so there is no focus ring to draw. A row with no icon lines up with the ones
// that have one.
const ROW = [
  "relative flex min-h-(--ok-trigger-menu-row) cursor-default items-center gap-(--ok-trigger-menu-gap) rounded-inner px-(--ok-trigger-menu-px) text-start outline-none select-none",
  "data-highlighted:bg-(--ok-fill-2)",
  "data-disabled:opacity-50",
  "group-data-has-icons/list:[&:not([data-has-icon])]:ps-(--ok-trigger-menu-inset)",
  "[&_svg]:shrink-0",
].join(" ");

// The height, the text and the icon of a row follow the size of the field: the row ladder has three
// steps, so the sizes above `lg` share its row, with the text of their own size.
const ROW_SIZE: Record<Size, string> = {
  xs: "ok-step-xs [--ok-trigger-menu-row:var(--ok-row-sm)] [--ok-trigger-menu-icon:var(--ok-control-xs-icon)]",
  sm: "ok-step-sm [--ok-trigger-menu-row:var(--ok-row-md)] [--ok-trigger-menu-icon:var(--ok-control-sm-icon)]",
  default:
    "ok-step-sm [--ok-trigger-menu-row:var(--ok-row-md)] [--ok-trigger-menu-icon:var(--ok-control-md-icon)]",
  lg: "ok-step-sm [--ok-trigger-menu-row:var(--ok-row-lg)] [--ok-trigger-menu-icon:var(--ok-control-lg-icon)]",
  xl: "ok-step-base [--ok-trigger-menu-row:var(--ok-row-lg)] [--ok-trigger-menu-icon:var(--ok-control-xl-icon)]",
  "2xl":
    "ok-step-lg [--ok-trigger-menu-row:var(--ok-row-lg)] [--ok-trigger-menu-icon:var(--ok-control-2xl-icon)]",
};

type TriggerMenuItemProps = Omit<
  React.ComponentProps<typeof TriggerMenuItemPrimitive>,
  "className"
> & {
  className?: string;
};

/**
 * One suggestion. Choosing it, with a press or with Enter or Tab while it is highlighted,
 * replaces the trigger and what was typed after it with its `label`, then a space. Give `label`
 * when the content is more than plain text, `keywords` for more words to match, and `disabled` to
 * keep it in the list without letting it be chosen. `onSelect` runs first and can insert
 * something else with `details.insert()`.
 */
function TriggerMenuItem({ className, ...props }: TriggerMenuItemProps) {
  return <TriggerMenuItemPrimitive {...props} className={cn(ROW, className)} />;
}

/**
 * An icon in a suggestion. Screen readers, filtering and the text a choice inserts skip it, and
 * `mirror` flips it in RTL text, for icons that point a way. A list with an icon in some
 * suggestions lines the others up.
 */
function TriggerMenuItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItemIconPrimitive>) {
  return (
    <TriggerMenuItemIconPrimitive
      {...props}
      className={cn(
        "inline-flex shrink-0 text-muted-foreground [&_svg]:size-(--ok-trigger-menu-icon)",
        className as string,
      )}
    />
  );
}

/**
 * A quiet line at the end of a suggestion, such as a handle or a state. Its text is part of what
 * the item says, not of what it inserts: give the item a `label`.
 */
function TriggerMenuItemHint({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trigger-menu-item-hint"
      {...props}
      className={cn(
        "ms-auto ps-(--ok-space-stack-md) text-xs whitespace-nowrap text-muted-foreground",
        className,
      )}
    />
  );
}

/** A group of suggestions. Name it with a `TriggerMenuGroupLabel`. */
function TriggerMenuGroup(props: React.ComponentProps<typeof TriggerMenuGroupPrimitive>) {
  return <TriggerMenuGroupPrimitive {...props} />;
}

/** A group's heading. It names the group, and the arrow keys skip it. */
function TriggerMenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroupLabelPrimitive>) {
  return (
    <TriggerMenuGroupLabelPrimitive
      {...props}
      className={cn(
        "ok-text px-(--ok-trigger-menu-px) py-(--ok-space-stack-xs) text-xs font-medium text-muted-foreground",
        className as string,
      )}
    />
  );
}

/** A line between groups or suggestions. Screen readers skip it. */
function TriggerMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuSeparatorPrimitive>) {
  return (
    <TriggerMenuSeparatorPrimitive
      {...props}
      className={cn(
        "-mx-(--ok-trigger-menu-pad) my-(--ok-space-stack-xs) h-px bg-(--ok-fill-2)",
        className as string,
      )}
    />
  );
}

type TriggerMenuEmptyProps = Omit<
  React.ComponentProps<typeof TriggerMenuEmptyPrimitive>,
  "className"
> & { className?: string };

/**
 * What shows while nothing matches. Rendering it keeps the list open with this message; without
 * it the list closes until something matches again. Without children it says "No results", or
 * "Loading" while suggestions are on their way. Put it in the content, before the list.
 */
function TriggerMenuEmpty({ className, children, ...props }: TriggerMenuEmptyProps) {
  const messages = useMessages();
  return (
    <TriggerMenuEmptyPrimitive
      {...props}
      className={cn(
        "px-(--ok-space-inset-sm) py-(--ok-space-inset-md) text-center text-sm text-muted-foreground empty:hidden",
        className,
      )}
    >
      {children ??
        ((state: { empty: boolean; loading: boolean }) =>
          state.empty ? (state.loading ? messages.loading : messages.noResults) : null)}
    </TriggerMenuEmptyPrimitive>
  );
}

type TriggerMenuStatusProps = Omit<
  React.ComponentProps<typeof TriggerMenuStatusPrimitive>,
  "className"
> & {
  className?: string;
  /** Draws the line instead of hiding it from sight. Screen readers hear it either way. */
  visible?: boolean;
};

/**
 * A polite line that screen readers hear once typing pauses: how many suggestions there are and
 * which keys choose one, that they are loading, or that they could not be loaded. It is hidden
 * from sight unless `visible`, and a TriggerMenu draws one when you leave it out. The field never
 * says these things itself, so keep it.
 */
function TriggerMenuStatus({
  className,
  visible = false,
  children,
  ...props
}: TriggerMenuStatusProps) {
  const messages = useMessages();
  return (
    <TriggerMenuStatusPrimitive
      {...props}
      className={cn(
        visible
          ? "px-(--ok-trigger-menu-px) py-(--ok-space-stack-xs) text-xs text-muted-foreground empty:hidden"
          : "sr-only",
        className,
      )}
    >
      {children ??
        ((state: { open: boolean; status: string; loading: boolean; count: number }) =>
          !state.open
            ? ""
            : state.loading
              ? messages.loading
              : state.status === "error"
                ? messages.triggerMenuError
                : state.count === 0
                  ? messages.noResults
                  : `${messages.resultsCount.replace("{n}", String(state.count))}. ${messages.triggerMenuKeys}`)}
    </TriggerMenuStatusPrimitive>
  );
}

/**
 * Ghost text at the caret for the arguments of a command that are still to type, such as
 * `<status>`. Screen readers skip it: the status names the argument. Place it beside the field.
 */
function TriggerMenuHint({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuHintPrimitive>) {
  return (
    <TriggerMenuHintPrimitive
      {...props}
      className={cn("text-muted-foreground", className as string)}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// Suggestions as data.
// ---------------------------------------------------------------------------------------------

/**
 * One suggestion as data. `icon` and `hint` are OKUI's, drawn by `TriggerMenuItems`; `mirror`
 * flips the icon in RTL text.
 */
type TriggerMenuEntry<T = string> = Omit<TriggerMenuDataItem<T>, "arguments"> & {
  icon?: IconSource;
  mirror?: boolean;
  /** A quiet line at the end of the row, such as a handle. */
  hint?: string;
  arguments?: TriggerMenuDataItem<T>["arguments"];
};
type TriggerMenuEntryGroup<T = string> = Omit<TriggerMenuDataGroup<T>, "items"> & {
  items: (TriggerMenuEntry<T> | (T & string))[];
};
type TriggerMenuSeparatorEntry = { type: "separator" };
/** The suggestions of a trigger as data: items, plain strings, groups and separators. */
type TriggerMenuData<T = string> = (
  | TriggerMenuEntry<T>
  | TriggerMenuEntryGroup<T>
  | TriggerMenuSeparatorEntry
  | (T & string)
)[];

/**
 * Draws suggestions given as data with these parts: rows with their icon and hint, groups and
 * separators. A list with no children does it for you; use it to lay the list out yourself.
 */
function TriggerMenuItems({ items }: { items: TriggerMenuData<unknown> }) {
  return (
    <>
      {items.map((entry, index) => {
        if (typeof entry !== "string" && "type" in entry) {
          if (entry.type === "separator")
            return <TriggerMenuSeparator key={`separator-${index}`} />;
          const group = entry as TriggerMenuEntryGroup<unknown>;
          return (
            <TriggerMenuGroup key={`group-${index}-${group.label ?? ""}`}>
              {group.label ? <TriggerMenuGroupLabel>{group.label}</TriggerMenuGroupLabel> : null}
              <TriggerMenuItems items={group.items} />
            </TriggerMenuGroup>
          );
        }
        const item: TriggerMenuEntry<unknown> =
          typeof entry === "string"
            ? { value: entry, label: entry }
            : (entry as TriggerMenuEntry<unknown>);
        return (
          <TriggerMenuItem
            key={String(item.value)}
            value={item.value}
            label={item.label}
            keywords={item.keywords}
            disabled={item.disabled}
          >
            {item.icon ? (
              <TriggerMenuItemIcon mirror={item.mirror}>
                <SourceIcon source={item.icon} />
              </TriggerMenuItemIcon>
            ) : null}
            {item.label}
            {item.hint ? <TriggerMenuItemHint>{item.hint}</TriggerMenuItemHint> : null}
          </TriggerMenuItem>
        );
      })}
    </>
  );
}

export {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuHint,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuItemHint,
  TriggerMenuItemIcon,
  TriggerMenuItems,
  TriggerMenuList,
  TriggerMenuSeparator,
  TriggerMenuStatus,
  createTriggerMenuController,
  textFieldAdapter,
};
export type {
  TextEditorAdapter,
  TriggerDefinition,
  TriggerMenuController,
  TriggerMenuData,
  TriggerMenuEntry,
  TriggerMenuEntryGroup,
  TriggerMenuInputProps,
  TriggerMenuItemProps,
  TriggerMenuProps,
  TriggerMenuSelectDetails,
};
