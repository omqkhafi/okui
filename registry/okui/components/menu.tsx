// SPDX-License-Identifier: Apache-2.0
"use client";

import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import {
  createMenuController,
  Menu as MenuPrimitive,
  MenuCheckboxItem as MenuCheckboxItemPrimitive,
  MenuContent as MenuContentPrimitive,
  MenuContextTrigger as MenuContextTriggerPrimitive,
  MenuGroup as MenuGroupPrimitive,
  MenuGroupLabel as MenuGroupLabelPrimitive,
  MenuItem as MenuItemPrimitive,
  MenuItemIcon as MenuItemIconPrimitive,
  MenuItemIndicator as MenuItemIndicatorPrimitive,
  MenuRadioGroup as MenuRadioGroupPrimitive,
  MenuRadioItem as MenuRadioItemPrimitive,
  MenuSeparator as MenuSeparatorPrimitive,
  MenuSub as MenuSubPrimitive,
  MenuSubContent as MenuSubContentPrimitive,
  MenuSubTrigger as MenuSubTriggerPrimitive,
  MenuTrigger as MenuTriggerPrimitive,
  type MenuContentState,
  type MenuData,
  type MenuProps as MenuPrimitiveProps,
} from "@ui-sdk/react/menu";
import { createMenubarController, Menubar as MenubarPrimitive } from "@ui-sdk/react/menubar";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { cn } from "@/lib/utils";

// A Menu is a menu button: a trigger that opens a list of actions and settings. Put in a Menubar it
// is one menu of a row of them, which share a tab stop and open one after another. The Menubar is
// part of this file because it is the same menu in a different place: every part below works in
// both, and the Menubar only supplies the bar and the look of its triggers.
type BarContextValue = { variant: FieldVariant };

const BarContext = React.createContext<BarContextValue | null>(null);
const LookContext = React.createContext<FieldVariant | undefined>(undefined);
// The `items` of the Menu, which a `MenuContent` with no children of its own draws.
const ItemsContext = React.createContext<MenuData | undefined>(undefined);

// Which look a popup has, as `variant` of a Select does: the edge and a light fill, a fill with no
// edge, or no box at all.
const POPUP_VARIANT: Record<FieldVariant, string> = {
  outline: "",
  soft: "border-transparent bg-secondary shadow-md",
  bare: "border-transparent shadow-none",
};

// The panel: a raised surface with the edge of a card. Its padding is a variable so the corners of
// the rows can be the panel's corner minus it, the nested radius. The enter and exit are
// Foundation's `ok-popup` over --ok-dur-menu, so reduced motion keeps only a fade. A sheet fills
// the width, loses its lower corners and its shadow, and gets a handle to swipe by.
const POPUP = [
  "group/popup ok-popup ok-text pointer-events-auto m-0 min-w-[max(var(--anchor-width),10rem)] max-w-[calc(100vw-1rem)] max-h-(--available-height) overflow-y-auto overscroll-contain rounded-(--ok-radius-surface) border border-(--ok-edge) bg-popover p-(--ok-menu-pad) text-sm whitespace-normal text-popover-foreground shadow-md outline-none",
  "[--ok-edge:var(--border-strong,var(--border))] [--ok-menu-inset:2.125rem] [--ok-menu-pad:0.25rem] [--ok-popup-duration:var(--ok-dur-menu)]",
  "data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[max(var(--ok-menu-pad),env(safe-area-inset-bottom))] data-[presentation=sheet]:shadow-none data-[presentation=sheet]:[--ok-menu-pad:0.5rem]",
  "data-[presentation=sheet]:before:mx-auto data-[presentation=sheet]:before:mb-1 data-[presentation=sheet]:before:block data-[presentation=sheet]:before:h-1 data-[presentation=sheet]:before:w-10 data-[presentation=sheet]:before:rounded-full data-[presentation=sheet]:before:bg-(--ok-edge)",
].join(" ");

// A panel with an arrow cannot clip, or the arrow's tip would be cut: the rows scroll in an inner
// element there.
const NO_CLIP = "overflow-visible data-[presentation=sheet]:overflow-y-auto";

// The arrow is a square turned 45 degrees, the color of the panel, with the panel's edge on the two
// sides that show. UI SDK puts --arrow-offset on the panel: how far along the edge the trigger's
// center is. Its own direction is pinned to ltr, so the logical offsets are the edge offsets
// whatever the page direction is. The square is 0.625rem and the edge 1px, so the start is half
// the square and the edge before the measured offset. A sheet has no trigger to point at, and a
// submenu points at nothing, so neither has one.
const ARROW = [
  "pointer-events-none absolute size-2.5 rotate-45 border-(--ok-edge) bg-popover [--arrow-from:calc(var(--arrow-offset)-0.3125rem-1px)] [direction:ltr]",
  "group-data-[presentation=sheet]/popup:hidden group-data-nested/popup:hidden",
  "group-data-[side=top]/popup:-bottom-1.5 group-data-[side=top]/popup:start-(--arrow-from) group-data-[side=top]/popup:border-e group-data-[side=top]/popup:border-b",
  "group-data-[side=bottom]/popup:-top-1.5 group-data-[side=bottom]/popup:start-(--arrow-from) group-data-[side=bottom]/popup:border-s group-data-[side=bottom]/popup:border-t",
  "group-data-[side=left]/popup:-end-1.5 group-data-[side=left]/popup:top-(--arrow-from) group-data-[side=left]/popup:border-e group-data-[side=left]/popup:border-t",
  "group-data-[side=right]/popup:-start-1.5 group-data-[side=right]/popup:top-(--arrow-from) group-data-[side=right]/popup:border-s group-data-[side=right]/popup:border-b",
].join(" ");

// Children of a part may be a function of its state. These add something before or after them
// without losing that.
type Children<State> = React.ReactNode | ((state: State) => React.ReactNode);

function around<State>(
  children: Children<State>,
  before?: React.ReactNode,
  after?: React.ReactNode,
) {
  if (typeof children === "function") {
    return (state: State) => (
      <>
        {before}
        {children(state)}
        {after}
      </>
    );
  }
  return (
    <>
      {before}
      {children}
      {after}
    </>
  );
}

type MenuProps = Omit<MenuPrimitiveProps, "presentation"> & {
  /** How the popup looks: `outline` (default), `soft` with a fill and no edge, or `bare` with no box. */
  variant?: FieldVariant;
  /**
   * `"auto"` (the default) shows the menu as a bottom sheet on a small touch screen and as a popup
   * elsewhere; `"sheet"` always does, `"popover"` never. A context menu and the menus of a
   * Menubar are always popups.
   */
  presentation?: MenuPrimitiveProps["presentation"];
};

/**
 * A list of actions and settings opened from a button: items, groups, checkboxes, radio choices
 * and submenus, with typeahead, shortcuts and the arrow keys, closed by choosing, Escape or a press
 * outside. Put a `MenuTrigger` and a `MenuContent` in it; a `MenuContextTrigger` opens it at the
 * pointer instead. On a small touch screen it is a bottom sheet. Inside a `Menubar` it is one of
 * its menus.
 */
function Menu({ variant: own, presentation = "auto", ...props }: MenuProps) {
  const bar = React.useContext(BarContext);
  const messages = useMessages();
  const { variant } = useFieldLook({ variant: own ?? bar?.variant });
  return (
    <LookContext.Provider value={variant}>
      <ItemsContext.Provider value={props.items}>
        <MenuPrimitive
          presentation={presentation}
          pendingAnnouncement={messages.menuPending}
          {...props}
        />
      </ItemsContext.Provider>
    </LookContext.Provider>
  );
}

// A trigger in a bar is a menu item of the bar: a flat button that fills while its menu is open.
// The row's corner is the bar's minus the bar's 0.25rem padding.
const BAR_TRIGGER =
  "ok-text inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[calc(var(--ok-radius-surface)-0.25rem)] px-3 text-sm font-medium whitespace-nowrap text-foreground outline-none select-none ok-focus-ring hover:bg-accent hover:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground aria-disabled:opacity-50 group-data-[orientation=vertical]/bar:justify-start [&_svg]:size-4 [&_svg]:shrink-0";

type MenuTriggerProps = Omit<React.ComponentProps<typeof MenuTriggerPrimitive>, "className"> & {
  className?: string;
};

/**
 * The button that opens the menu. It has no style of its own outside a Menubar: pass a Button to
 * `render`. In a Menubar it is flat and fills while its menu is open. `shortcut` opens the menu
 * from anywhere, and `payload` and `controller` connect a trigger outside the Menu.
 */
function MenuTrigger({ className, ...props }: MenuTriggerProps) {
  const bar = React.useContext(BarContext);
  return <MenuTriggerPrimitive {...props} className={cn(bar && BAR_TRIGGER, className)} />;
}

type MenuContextTriggerProps = Omit<
  React.ComponentProps<typeof MenuContextTriggerPrimitive>,
  "className"
> & { className?: string };

/**
 * An area that opens the menu at the pointer on a secondary click or a long press, and on Shift+F10 or
 * the context-menu key while it has focus: give it a `tabIndex`. It has no style of its own. With
 * `disabled` the browser's own menu shows instead.
 */
function MenuContextTrigger({ className, ...props }: MenuContextTriggerProps) {
  return (
    <MenuContextTriggerPrimitive
      {...props}
      className={cn("[-webkit-touch-callout:none]", className)}
    />
  );
}

type MenuContentProps<Payload = unknown> = Omit<
  React.ComponentProps<typeof MenuContentPrimitive<Payload>>,
  "className" | "children"
> & {
  className?: string;
  /** What is in the menu. A function receives its state, whose `payload` is the one of the trigger that opened it. */
  children?: Children<MenuContentState<Payload>>;
  /** The look of this popup, in place of the Menu's. */
  variant?: FieldVariant;
  /** A pointer toward the trigger, on the side the menu landed on. Off by default. */
  arrow?: boolean;
};

/**
 * The popup. `side` and `align` choose where it starts (`start` and `end` follow the page
 * direction); it flips to the other side, or shifts along it, when there is no room. `sideOffset`,
 * `alignOffset` and `collisionPadding` fine-tune it, and `arrow` adds a pointer. Submenus open to
 * the side the page reads toward, and the arrow key toward them enters them.
 */
function MenuContent<Payload = unknown>(props: MenuContentProps<Payload>) {
  return <Popup<Payload> Primitive={MenuContentPrimitive} {...props} />;
}

type PopupProps<Payload> = MenuContentProps<Payload> & {
  Primitive: typeof MenuContentPrimitive;
};

// The root panel and the submenu's are the same surface on two UI SDK parts.
function Popup<Payload = unknown>({
  Primitive,
  className,
  children,
  variant: own,
  arrow = false,
  sideOffset,
  collisionPadding = 8,
  arrowPadding = 12,
  ...props
}: PopupProps<Payload>) {
  const inherited = React.useContext(LookContext);
  const items = React.useContext(ItemsContext);
  const variant = own ?? inherited ?? "outline";
  // A menu given `items` and a content with nothing in it draws the items with these parts.
  const body = children ?? (items ? <MenuItems items={items} /> : children);
  const wrapped = (state?: MenuContentState<Payload>) => (
    <>
      {arrow ? (
        <div className="max-h-[calc(var(--available-height)-2*var(--ok-menu-pad)-2px)] overflow-y-auto overscroll-contain data-[presentation=sheet]:max-h-none">
          {typeof body === "function" ? body(state as MenuContentState<Payload>) : body}
        </div>
      ) : typeof body === "function" ? (
        body(state as MenuContentState<Payload>)
      ) : (
        body
      )}
      {arrow ? <span aria-hidden="true" data-slot="menu-arrow" className={ARROW} /> : null}
    </>
  );
  return (
    <Primitive<Payload>
      data-variant={variant}
      sideOffset={
        sideOffset ?? (Primitive === MenuSubContentPrimitive ? undefined : arrow ? 12 : 6)
      }
      collisionPadding={collisionPadding}
      arrowPadding={arrowPadding}
      {...props}
      className={cn(POPUP, POPUP_VARIANT[variant], arrow && NO_CLIP, className)}
    >
      {typeof body === "function"
        ? (state: MenuContentState<Payload>) => wrapped(state)
        : wrapped()}
    </Primitive>
  );
}

// A row: the highlighted one is filled, and a disabled one dims but stays in the arrow-key order.
// Its corner is the panel's minus the panel's padding. A row with no icon of its own lines up with
// the ones that have one, once the menu has any. The shortcut is on the end side, in keys that read
// left to right in every language.
const ROW = [
  "relative flex min-h-8 cursor-default items-center gap-2 rounded-[calc(var(--ok-radius-surface)-var(--ok-menu-pad))] px-2.5 py-1.5 text-start text-sm outline-none select-none",
  "group-data-[presentation=sheet]/popup:min-h-11",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground group-data-[variant=soft]/popup:data-highlighted:bg-foreground/10 group-data-[variant=soft]/popup:data-highlighted:text-foreground",
  "data-disabled:opacity-50 data-pending:opacity-70",
  "group-data-has-icons/popup:[&:not([data-has-icon])]:ps-(--ok-menu-inset)",
  "[&_svg]:size-4 [&_svg]:shrink-0",
  "[&_[data-slot=menu-shortcut]]:text-xs [&_[data-slot=menu-shortcut]]:tabular-nums [&_[data-slot=menu-shortcut]]:whitespace-nowrap [&_[data-slot=menu-shortcut]]:opacity-70 [&_[data-slot=menu-shortcut]]:[direction:ltr] [&_[data-slot=menu-shortcut]]:[unicode-bidi:isolate]",
].join(" ");

// A destructive row is red while it rests and a light red while it is highlighted.
const DESTRUCTIVE =
  "data-destructive:text-destructive data-destructive:data-highlighted:bg-destructive/10 data-destructive:data-highlighted:text-destructive";

const INSET = "ps-(--ok-menu-inset)";

type ItemProps<P> = Omit<P, "className"> & {
  className?: string;
  /** Lines the row up with the ones that have an icon or a check, when it has none itself. */
  inset?: boolean;
};

type MenuItemProps = ItemProps<React.ComponentProps<typeof MenuItemPrimitive>>;

// A label that takes the rest of the row, so the shortcut is at its end whatever else is in it.
const LABEL = "flex min-w-0 flex-1 items-center gap-2";

function inside<State>(children: Children<State>): Children<State> {
  if (typeof children === "function") {
    return (state: State) => <span className={LABEL}>{children(state)}</span>;
  }
  return <span className={LABEL}>{children}</span>;
}

/**
 * An action. Choosing it, by the pointer or with Enter or Space, runs `onSelect` and `onAction`
 * and closes the menu; `closeOnSelect={false}` keeps it open. `shortcut` shows the keys for the
 * platform, such as `⌘S` or `Ctrl+S`, and sets `aria-keyshortcuts`; your app owns the key handler.
 * `destructive` makes it red and marks it `data-agent-confirm`, so an agent asks a person first.
 * A disabled item stays focusable so it can be found. Pass a link to `render` for navigation.
 */
function MenuItem({ className, inset, destructive, shortcut, children, ...props }: MenuItemProps) {
  const messages = useMessages();
  return (
    <MenuItemPrimitive
      destructive={destructive}
      shortcut={shortcut}
      data-agent-confirm={destructive ? messages.confirmByPerson : undefined}
      {...props}
      className={cn(ROW, DESTRUCTIVE, inset && INSET, className)}
    >
      {shortcut ? inside(children) : children}
    </MenuItemPrimitive>
  );
}

// The check or dot of a checkbox or radio row sits in the slot at the start of the row, which is
// why the row has the inset.
const INDICATOR =
  "absolute start-2.5 inline-flex size-4 items-center justify-center [&_svg]:size-4";

type MenuCheckboxItemProps = ItemProps<React.ComponentProps<typeof MenuCheckboxItemPrimitive>>;

/**
 * An item that checks and unchecks an option. It keeps the menu open, so several can be changed
 * in one visit; `closeOnSelect` changes that. `checked` with `onCheckedChange` controls it, or
 * `defaultChecked` leaves it to the item. The check is drawn for you.
 */
function MenuCheckboxItem({ className, inset: _inset, children, ...props }: MenuCheckboxItemProps) {
  const indicator = (
    <MenuItemIndicatorPrimitive className={INDICATOR}>
      <Icon icon={Tick02Icon} size={16} />
    </MenuItemIndicatorPrimitive>
  );
  return (
    <MenuCheckboxItemPrimitive {...props} className={cn(ROW, INSET, className)}>
      {around(children, indicator)}
    </MenuCheckboxItemPrimitive>
  );
}

/**
 * Radio items that share one value, so one of them is chosen. It keeps the menu open. `value` with
 * `onValueChange` controls it, or `defaultValue` leaves it to the group; `name` names the group in
 * the menu's `onValueChange`. Name it with a `MenuGroupLabel` inside.
 */
function MenuRadioGroup<T extends string = string>(
  props: React.ComponentProps<typeof MenuRadioGroupPrimitive<T>>,
) {
  return <MenuRadioGroupPrimitive<T> {...props} />;
}

type MenuRadioItemProps = ItemProps<React.ComponentProps<typeof MenuRadioItemPrimitive>>;

/** An item of a `MenuRadioGroup`. Choosing it makes its `value` the group's, and a dot marks it. */
function MenuRadioItem({ className, inset: _inset, children, ...props }: MenuRadioItemProps) {
  const indicator = (
    <MenuItemIndicatorPrimitive className={INDICATOR}>
      <span className="size-2 rounded-(--ok-radius-full) bg-current" />
    </MenuItemIndicatorPrimitive>
  );
  return (
    <MenuRadioItemPrimitive {...props} className={cn(ROW, INSET, className)}>
      {around(children, indicator)}
    </MenuRadioItemPrimitive>
  );
}

/**
 * The check or dot of a checkbox or radio item, for a row you lay out yourself. `MenuCheckboxItem`
 * and `MenuRadioItem` already draw one. It shows while the item is checked, or always with
 * `keepMounted`.
 */
function MenuItemIndicator({
  className,
  ...props
}: React.ComponentProps<typeof MenuItemIndicatorPrimitive>) {
  return (
    <MenuItemIndicatorPrimitive
      {...props}
      className={cn("inline-flex size-4 items-center justify-center", className as string)}
    />
  );
}

/**
 * An icon in an item. Screen readers and typeahead skip it, and `mirror` flips it in RTL
 * text, for icons that point a way. A menu with an icon in some items lines the others up.
 */
function MenuItemIcon({ className, ...props }: React.ComponentProps<typeof MenuItemIconPrimitive>) {
  return (
    <MenuItemIconPrimitive
      {...props}
      className={cn(
        "inline-flex shrink-0 text-muted-foreground [&_svg]:size-4",
        className as string,
      )}
    />
  );
}

/** A group of items, named by a `MenuGroupLabel`. */
function MenuGroup(props: React.ComponentProps<typeof MenuGroupPrimitive>) {
  return <MenuGroupPrimitive {...props} />;
}

type MenuGroupLabelProps = Omit<
  React.ComponentProps<typeof MenuGroupLabelPrimitive>,
  "className"
> & {
  className?: string;
  /** Lines the label up with rows that have an icon or a check. */
  inset?: boolean;
};

/** The heading of a group. It names the group, and it is not an item: the arrow keys skip it. */
function MenuGroupLabel({ className, inset, ...props }: MenuGroupLabelProps) {
  return (
    <MenuGroupLabelPrimitive
      {...props}
      className={cn(
        "ok-text px-2.5 py-1.5 text-xs font-medium text-muted-foreground",
        inset && INSET,
        className,
      )}
    />
  );
}

/** A line between items or groups. It is not an item and the arrow keys skip it. */
function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuSeparatorPrimitive>) {
  return (
    <MenuSeparatorPrimitive
      {...props}
      className={cn("-mx-(--ok-menu-pad) my-1 h-px bg-border", className as string)}
    />
  );
}

/**
 * A submenu. Put a `MenuSubTrigger` and a `MenuSubContent` in it, inside a menu's content, to any
 * depth. `delay` is how long the pointer rests on the trigger before it opens.
 */
function MenuSub(props: React.ComponentProps<typeof MenuSubPrimitive>) {
  return <MenuSubPrimitive {...props} />;
}

type MenuSubTriggerProps = ItemProps<React.ComponentProps<typeof MenuSubTriggerPrimitive>>;

/**
 * The item that opens its submenu, with an arrow at the end that points the way the submenu
 * opens: toward the end of the line, mirrored in RTL pages. The arrow key toward the
 * submenu enters it and the one back leaves it. Hovering opens it after `delay`.
 */
function MenuSubTrigger({ className, inset, children, ...props }: MenuSubTriggerProps) {
  return (
    <MenuSubTriggerPrimitive
      {...props}
      className={cn(
        ROW,
        "data-open:bg-accent data-open:text-accent-foreground",
        inset && INSET,
        className,
      )}
    >
      {around(
        children,
        undefined,
        <Icon icon={ArrowRight01Icon} size={16} className="ms-auto text-muted-foreground" />,
      )}
    </MenuSubTriggerPrimitive>
  );
}

/** The submenu's popup, beside its trigger. It takes the props of `MenuContent`, without an arrow. */
function MenuSubContent<Payload = unknown>(props: Omit<MenuContentProps<Payload>, "arrow">) {
  return <Popup<Payload> Primitive={MenuSubContentPrimitive} {...props} />;
}

/**
 * Draws a data menu, the `items` of a Menu, with these parts. A `MenuContent` with no children
 * does it for you; use it to lay the rows out yourself while `items` keeps their shortcuts
 * registered.
 */
function MenuItems({ items }: { items: MenuData }) {
  return (
    <>
      {items.map((entry, index) => {
        const item = typeof entry === "string" ? { value: entry, label: entry } : entry;
        switch (item.type) {
          case undefined:
          case "item":
            return (
              <MenuItem
                key={item.value}
                value={item.value}
                disabled={item.disabled}
                shortcut={item.shortcut}
                closeOnSelect={item.closeOnSelect}
                destructive={item.destructive}
              >
                {item.label}
              </MenuItem>
            );
          case "separator":
            return <MenuSeparator key={`separator-${index}`} />;
          case "group":
            return (
              <MenuGroup key={`group-${index}`}>
                {item.label ? <MenuGroupLabel>{item.label}</MenuGroupLabel> : null}
                <MenuItems items={item.items} />
              </MenuGroup>
            );
          case "checkbox":
            return (
              <MenuCheckboxItem
                key={item.value}
                value={item.value}
                disabled={item.disabled}
                checked={item.checked}
                defaultChecked={item.defaultChecked}
                closeOnSelect={item.closeOnSelect}
              >
                {item.label}
              </MenuCheckboxItem>
            );
          case "radio-group":
            return (
              <MenuRadioGroup
                key={item.name}
                name={item.name}
                value={item.value}
                defaultValue={item.defaultValue}
              >
                {item.label ? <MenuGroupLabel>{item.label}</MenuGroupLabel> : null}
                {item.items.map((radio) => (
                  <MenuRadioItem key={radio.value} value={radio.value} disabled={radio.disabled}>
                    {radio.label}
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            );
          case "submenu":
            return (
              <MenuSub key={`submenu-${index}`}>
                <MenuSubTrigger disabled={item.disabled}>{item.label}</MenuSubTrigger>
                <MenuSubContent>
                  <MenuItems items={item.items} />
                </MenuSubContent>
              </MenuSub>
            );
        }
      })}
    </>
  );
}

type MenubarProps = Omit<React.ComponentProps<typeof MenubarPrimitive>, "className"> & {
  className?: string;
  /** How the bar looks: `outline` (default), `soft` with a fill and no edge, or `bare` with no box. The popups follow it. */
  variant?: FieldVariant;
};

// The bar is a surface of its own, with the edge a field has.
const BAR = [
  "group/bar ok-text inline-flex items-center gap-1 rounded-(--ok-radius-surface) border border-(--ok-edge) bg-background p-1 [--ok-edge:var(--border-strong,var(--border))]",
  "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-disabled:opacity-60",
].join(" ");

const BAR_VARIANT: Record<FieldVariant, string> = {
  outline: "",
  soft: "border-transparent bg-secondary",
  bare: "border-transparent bg-transparent",
};

/**
 * A row of menus, like the one of a desktop application: one tab stop, and the arrow keys along
 * it (reversed in RTL pages) move between the triggers and, while a menu is open, from
 * menu to menu. Once one is open, pointing at another trigger opens that one instead. Put a `Menu`
 * for each, with its trigger and content, inside; a `Menubar` is named by `aria-label`, and by
 * "Menu bar" in the page's language when it has none. Each menu has everything a Menu has.
 */
function Menubar({
  className,
  variant: own,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  ...props
}: MenubarProps) {
  const { variant } = useFieldLook({ variant: own });
  const messages = useMessages();
  const value = React.useMemo(() => ({ variant }), [variant]);
  return (
    <BarContext.Provider value={value}>
      <MenubarPrimitive
        data-variant={variant}
        aria-label={ariaLabel ?? (labelledBy ? undefined : messages.menubar)}
        aria-labelledby={labelledBy}
        {...props}
        className={cn(BAR, BAR_VARIANT[variant], className)}
      />
    </BarContext.Provider>
  );
}

export {
  createMenubarController,
  createMenuController,
  Menu,
  Menubar,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuGroupLabel as MenuLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuItems,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
};
export type {
  MenuContentProps,
  MenuData,
  MenuItemProps,
  MenuProps,
  MenubarProps,
  MenuTriggerProps,
};
