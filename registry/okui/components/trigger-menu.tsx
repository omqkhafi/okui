// SPDX-License-Identifier: Apache-2.0
"use client";

import type { IconSvgElement } from "@hugeicons/react";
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

import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import { useFieldLook, type FieldVariant, LIT_EDGE } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { searchFilter } from "@/lib/okui/search";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

// What the root hands down: the look of the field and of the list, set once on the TriggerMenu.
// A part can still say otherwise for itself.
type Look = { variant?: FieldVariant; focusRing?: boolean; size?: Size };

const LookContext = React.createContext<Look>({});

// ---------------------------------------------------------------------------------------------
// The root.
// ---------------------------------------------------------------------------------------------

type TriggerMenuProps<T = string> = Omit<TriggerMenuPrimitiveProps<T>, "container"> & {
  /** The look of the field and of the list that opens from it: `outline` (default), `soft`, `bare`. */
  variant?: FieldVariant;
  /** Shows the soft focus halo while the field has the keyboard focus. Off by default. */
  focusRing?: boolean;
  /** The height of the field and of the rows of the list. `default` unless set. */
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
      variant={variant}
      focusRing={focusRing}
      fullWidth={fullWidth}
      alwaysLeft={alwaysLeft}
      className={className}
    />
  ) : (
    <Input
      size={size}
      variant={variant}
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

// The box. It opens from the caret, so it has no width of its own: it is as wide as its widest
// suggestion between a minimum and a maximum. Its radius is the surface's, and a row's is that
// minus the padding, the nested radius. Foundation's `ok-popup` moves it over --ok-dur-menu, which
// is a fade alone under reduced motion.
const POPUP = [
  "group/popup ok-popup ok-text m-0 min-w-48 max-w-[min(24rem,calc(100vw-1rem))] max-h-[min(var(--available-height),18rem)] overflow-y-auto overscroll-contain rounded-(--ok-radius-surface) border border-(--ok-edge) bg-popover p-(--ok-tm-pad) text-sm whitespace-normal text-popover-foreground shadow-md outline-none",
  "[--ok-edge:var(--border-strong,var(--border))] [--ok-tm-pad:0.25rem] [--ok-tm-inset:2.125rem] [--ok-popup-duration:var(--ok-dur-menu)]",
].join(" ");

// The list follows the look of its field, as the list of a Select does: `soft` has no edge and a
// filled surface, `bare` has no edge and no shadow.
const POPUP_VARIANT: Record<FieldVariant, string> = {
  outline: "",
  soft: "border-transparent bg-secondary",
  bare: "border-transparent shadow-none",
};

type TriggerMenuContentProps = Omit<
  React.ComponentProps<typeof TriggerMenuContentPrimitive>,
  "className"
> & {
  className?: string;
  /** The look of the list. Taken from the TriggerMenu when omitted. */
  variant?: FieldVariant;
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
  variant: ownVariant,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  collisionPadding = 8,
  children,
  ...props
}: TriggerMenuContentProps) {
  const look = React.useContext(LookContext);
  const { variant, depth } = useFieldLook({ variant: ownVariant ?? look.variant });
  return (
    <TriggerMenuContentPrimitive
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      data-variant={variant}
      {...props}
      className={cn(POPUP, POPUP_VARIANT[variant], depth && LIT_EDGE[variant], className)}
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

// A row. The highlighted one is filled and a disabled one dims; focus never moves into the list,
// so there is no focus ring to draw. A row with no icon lines up with the ones that have one.
const ROW = [
  "relative flex cursor-default items-center gap-2 rounded-[calc(var(--ok-radius-surface)-var(--ok-tm-pad))] px-2.5 py-1.5 text-start outline-none select-none",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground group-data-[variant=soft]/popup:data-highlighted:bg-foreground/10 group-data-[variant=soft]/popup:data-highlighted:text-foreground",
  "data-disabled:opacity-50",
  "group-data-has-icons/list:[&:not([data-has-icon])]:ps-(--ok-tm-inset)",
  "[&_svg]:size-4 [&_svg]:shrink-0",
].join(" ");

// The height and the text of a row follow the size of the field, as in the list of an Input.
const ROW_SIZE: Record<Size, string> = {
  xs: "min-h-7 text-xs",
  sm: "min-h-8 text-sm",
  default: "min-h-9 text-sm",
  lg: "min-h-10 text-sm",
  xl: "min-h-11 text-base",
  "2xl": "min-h-12 text-lg",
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
  const { size } = React.useContext(LookContext);
  return (
    <TriggerMenuItemPrimitive
      {...props}
      className={cn(ROW, ROW_SIZE[size ?? "default"], className)}
    />
  );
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
        "inline-flex shrink-0 text-muted-foreground [&_svg]:size-4",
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
      className={cn("ms-auto ps-3 text-xs whitespace-nowrap text-muted-foreground", className)}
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
        "ok-text px-2.5 py-1.5 text-xs font-medium text-muted-foreground",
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
      className={cn("-mx-(--ok-tm-pad) my-1 h-px bg-border", className as string)}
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
      className={cn("px-3 py-4 text-center text-sm text-muted-foreground empty:hidden", className)}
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
        visible ? "px-2.5 py-1.5 text-xs text-muted-foreground empty:hidden" : "sr-only",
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
  icon?: IconSvgElement;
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
                <Icon icon={item.icon} />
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
