// SPDX-License-Identifier: Apache-2.0
"use client";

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
import {
  createNavigationMenuController,
  NavigationMenu as NavigationMenuPrimitive,
  NavigationMenuContent as NavigationMenuContentPrimitive,
  NavigationMenuIndicator as NavigationMenuIndicatorPrimitive,
  NavigationMenuItem as NavigationMenuItemPrimitive,
  NavigationMenuLink as NavigationMenuLinkPrimitive,
  NavigationMenuLinkIcon as NavigationMenuLinkIconPrimitive,
  NavigationMenuList as NavigationMenuListPrimitive,
  NavigationMenuTrigger as NavigationMenuTriggerPrimitive,
  NavigationMenuViewport as NavigationMenuViewportPrimitive,
  type NavigationMenuContentState,
  type NavigationMenuProps as NavigationMenuPrimitiveProps,
  type NavigationMenuState,
  type NavigationMenuViewportProps,
} from "@ui-sdk/react/navigation-menu";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import {
  CONTROL_FOCUS,
  CONTROL_FOCUS_INSET,
  LIT_EDGE,
  POPUP_LOOK,
  SECONDARY_LOOK,
} from "@/lib/okui/look-maps";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  useActionFeedback,
  useOpenFeedback,
  useSelectFeedback,
  useToggleFeedback,
} from "@/lib/okui/feedback";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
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
  "pointer-events-none absolute size-2.5 rotate-45 border-(--ok-edge) bg-popover dark:group-data-[variant=soft]/popup:bg-[color-mix(in_oklab,var(--popover),var(--popover-foreground)_6%)] [--arrow-from:calc(var(--arrow-offset)-0.3125rem-1px)] [direction:ltr]",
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
  /** How the popup looks: `outline`, `soft` (default) with a fill and no edge, or `bare` with no box. */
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
function Menu({
  variant: own,
  presentation = "auto",
  onOpenChange,
  onValueChange,
  onCheckedChange,
  onAction,
  ...props
}: MenuProps) {
  const bar = React.useContext(BarContext);
  const messages = useMessages();
  const { variant } = useFieldLook({ variant: own ?? bar?.variant });
  // A menu opens and closes, an item runs, a radio is chosen and a checkbox is turned over, each
  // with a sound if the page has a provider.
  const handleOpenChange = useOpenFeedback(onOpenChange);
  const handleValueChange = useSelectFeedback(onValueChange);
  const handleCheckedChange = useToggleFeedback(onCheckedChange);
  const handleAction = useActionFeedback(onAction);
  return (
    <LookContext.Provider value={variant}>
      <ItemsContext.Provider value={props.items}>
        <MenuPrimitive
          presentation={presentation}
          pendingAnnouncement={messages.menuPending}
          {...props}
          onOpenChange={handleOpenChange}
          onValueChange={handleValueChange}
          onCheckedChange={handleCheckedChange}
          onAction={handleAction}
        />
      </ItemsContext.Provider>
    </LookContext.Provider>
  );
}

// A trigger in a bar is a menu item of the bar: a flat button that fills while its menu is open.
// The row's corner is the bar's minus the bar's 0.25rem padding.
const BAR_TRIGGER =
  "ok-text inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[calc(var(--ok-radius-surface)-0.25rem)] px-3 text-sm font-medium whitespace-nowrap text-foreground outline-transparent select-none hover:bg-accent hover:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground aria-disabled:opacity-50 group-data-[orientation=vertical]/bar:justify-start [&_svg]:size-4 [&_svg]:shrink-0";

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
  return (
    <MenuTriggerPrimitive
      {...props}
      className={cn(bar && [BAR_TRIGGER, CONTROL_FOCUS_INSET[bar.variant]], className)}
    />
  );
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
  const { depth } = useFieldLook({ variant });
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
      className={cn(
        POPUP,
        POPUP_LOOK[variant],
        depth && LIT_EDGE[variant],
        arrow && NO_CLIP,
        className,
      )}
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
      <Icon icon={CheckIcon} size={16} />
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
        <Icon icon={ChevronRightIcon} size={16} className="ms-auto text-muted-foreground" />,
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
  /** How the bar looks: `outline`, `soft` (default) with a fill and no edge, or `bare` with no box. The popups follow it. */
  variant?: FieldVariant;
};

// The bar is a surface of its own, with the edge a field has.
const BAR = [
  "group/bar ok-text inline-flex items-center gap-1 rounded-(--ok-radius-surface) border border-(--ok-edge) bg-background p-1 [--ok-edge:var(--border-strong,var(--border))]",
  "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-disabled:opacity-60",
].join(" ");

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
        className={cn(BAR, SECONDARY_LOOK[variant], className)}
      />
    </BarContext.Provider>
  );
}

// A NavigationMenu is the other kind of menu: the main links of a site, grouped into panels that open
// from a row of triggers. Its panels hold ordinary links, not actions, so it is a <nav> with
// disclosure buttons, not a `role="menu"`. It lives in this file because it shares the popup's look,
// the nested radius and the field variants with the Menu, and is the same family: pick a Menu for
// actions, a NavigationMenu for places.
type NavContextValue = {
  variant: FieldVariant;
  orientation: "horizontal" | "vertical";
  viewport: boolean;
  glide: boolean;
};

const NavContext = React.createContext<NavContextValue | null>(null);
// True inside a panel, where a link is a row of it; outside, a link is an item of the bar.
const PanelContext = React.createContext(false);

// One viewport holds whichever panel is open, takes its size and moves to its trigger. Its box
// is the popup's, and the width and height follow --viewport-width and --viewport-height, clipped so a
// panel sliding in or out stays inside. The enter and exit are the popup's (a scale and a fade) over
// --ok-dur-menu, which is 1ms under reduced motion.
const NAV_VIEWPORT = [
  "group/viewport ok-text pointer-events-auto m-0 box-border h-(--viewport-height) w-(--viewport-width) max-w-[calc(100vw-1rem)] origin-(--transform-origin) overflow-hidden rounded-(--ok-panel-radius) border border-(--ok-edge) bg-popover text-sm text-popover-foreground shadow-md outline-none",
  "[--ok-edge:var(--border-strong,var(--border))] [--panel-height:var(--available-height)]",
  "transition-[width,height,inset,opacity,scale] duration-(--ok-dur-menu) ease-out data-starting-style:scale-(--ok-popup-scale) data-starting-style:opacity-0 data-ending-style:scale-(--ok-popup-scale) data-ending-style:opacity-0",
].join(" ");

// A panel in the viewport sits at its corner with its own width, so the viewport can take its size;
// the padding is the panel's, not the viewport's. A panel that gives way to another slides out the
// way the other comes in, 3rem along the line: --ok-dir turns that around in RTL pages.
const NAV_PANEL_IN_VIEWPORT = [
  "absolute top-0 start-0 w-max min-w-48 max-w-[calc(100vw-1rem)] max-h-(--panel-height) overflow-y-auto overscroll-contain p-(--ok-menu-pad) outline-none",
  "transition-[translate,opacity] duration-(--ok-dur-menu) ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
  "data-[motion=from-end]:data-starting-style:translate-x-[calc(3rem*var(--ok-dir))] data-[motion=to-end]:data-ending-style:translate-x-[calc(3rem*var(--ok-dir))]",
  "data-[motion=from-start]:data-starting-style:translate-x-[calc(-3rem*var(--ok-dir))] data-[motion=to-start]:data-ending-style:translate-x-[calc(-3rem*var(--ok-dir))]",
].join(" ");

// A panel with no viewport is a popup like a Menu's.
const NAV_PANEL_POPUP = "overflow-y-auto";

// The lists of links in a panel are plain: the page's own list styles (a marker, a margin, a space
// between items) stay out. The panel's corner is --ok-panel-radius, and everything inside it that
// draws a corner (a row, its hover and focus background, the gliding bar) takes --ok-row-radius, the
// panel's minus the gap between them, which is --ok-menu-pad on every side, so the corners are
// concentric whatever the shape and radius settings are. It never goes below zero.
const NAV_PAD = [
  "[--ok-menu-inset:2.125rem] [--ok-menu-pad:0.25rem] [&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0 [&_li]:m-0",
  "[--ok-panel-radius:var(--ok-radius-surface)] [--ok-row-radius:max(calc(var(--ok-panel-radius)_-_var(--ok-menu-pad)),0px)]",
].join(" ");

// The highlight of a row in a panel: the text color at a low strength over whatever the panel is.
// Not `accent`, which is a fixed gray that is the panel's own ground in the soft look (the panel is
// `secondary`) and a hair off it in the dark theme, so pointing at a row changed nothing. A mix of the
// foreground is a step above any ground in the light and the dark theme and in every look. The
// row that is the current page keeps half of it, so it still reads while another row is pointed at.
const NAV_HL = "[--nav-hl:color-mix(in_oklab,var(--foreground)_9%,transparent)]";

// The gliding highlight of a panel: one surface that moves between its rows, on the timing of the
// menu (--ok-dur-menu is 1ms under reduced motion, and the bar is hidden there, so the rows keep
// their own plain background). It sits in the panel and scrolls with it. Its position and size are
// translate, width and height, set from the row it is on; the inline offset is negative in RTL
// because the bar is pinned to the start edge. `data-instant` places it with no travel, as the
// first placement after it has been hidden is, and `data-on` shows it.
const NAV_GLIDE_BAR = [
  "pointer-events-none absolute start-0 top-0 z-0 rounded-(--ok-row-radius) bg-(--nav-hl) opacity-0",
  "transition-[translate,width,height,opacity] duration-(--ok-dur-menu) ease-(--ok-ease-out) data-instant:transition-[opacity] data-on:opacity-100 motion-reduce:hidden",
].join(" ");

// The host of the bar wraps the panel's links. While the glide is on (and motion is allowed) the
// rows draw no highlight of their own, so the bar is the only one; with reduced motion they do.
const NAV_GLIDE_HOST = "group/glide relative motion-safe:[--nav-row-hover:transparent]";

// Keyboard focus on a trigger or a link is always drawn, in the text color and not the muted --ring:
// `focusRing` is the opt-in of text fields, whose own edge already shows focus, and these are buttons
// with a flat fill, so the mark is their only sign. It is the mark of the look (`CONTROL_FOCUS`) with its
// color set to --foreground (the system Highlight in forced colors), which is at least 3:1 on the
// page and on every fill, and a row in a panel draws it inside its edge so the panel does not clip it.
// What a trigger or a top-level link looks like: a flat button of the bar that fills while hovered
// or open. Inside a panel (a nested menu) it is a row of that panel instead.
const NAV_ITEM = [
  "ok-text group/trigger inline-flex shrink-0 items-center gap-1.5 text-sm font-medium whitespace-nowrap text-foreground no-underline outline-transparent select-none [--ok-ring-color:var(--foreground)] forced-colors:[--ok-ring-color:Highlight]",
  "hover:bg-accent hover:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground data-current:bg-accent data-current:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:size-4 [&_svg]:shrink-0",
].join(" ");

const NAV_ITEM_BAR =
  "h-9 rounded-(--ok-radius-control) px-3 group-data-[orientation=vertical]/list:flex-1 group-data-[orientation=vertical]/list:justify-between";

const NAV_ITEM_ROW = [
  "relative min-h-8 flex-1 justify-between rounded-(--ok-row-radius) px-2.5 py-1.5",
  "hover:bg-[var(--nav-row-hover,var(--nav-hl))] hover:text-foreground focus-visible:bg-[var(--nav-row-hover,var(--nav-hl))] data-open:bg-(--nav-hl) data-open:text-foreground",
].join(" ");

// A link in a panel: a row with a title and, under it, a hint. A link with an icon puts it first.
const NAV_LINK = [
  "ok-text flex items-center gap-2 rounded-(--ok-row-radius) px-2.5 py-2 text-sm leading-snug font-medium text-popover-foreground no-underline outline-transparent select-none [--ok-ring-color:var(--foreground)] forced-colors:[--ok-ring-color:Highlight]",
  "relative hover:bg-[var(--nav-row-hover,var(--nav-hl))] focus-visible:bg-[var(--nav-row-hover,var(--nav-hl))] data-current:bg-[color-mix(in_oklab,var(--nav-hl)_55%,transparent)]",
  "[&:has([data-slot=hint])]:flex-col [&:has([data-slot=hint])]:items-start [&:has([data-slot=hint])]:gap-0.5",
  "group-data-has-icons/panel:[&:not([data-has-icon])]:ps-(--ok-menu-inset)",
  "[&_svg]:size-4 [&_svg]:shrink-0",
  "[&_[data-slot=hint]]:line-clamp-2 [&_[data-slot=hint]]:text-xs [&_[data-slot=hint]]:font-normal [&_[data-slot=hint]]:text-muted-foreground",
].join(" ");

type NavViewportOptions = Pick<
  NavigationMenuViewportProps,
  | "side"
  | "align"
  | "sideOffset"
  | "alignOffset"
  | "collisionPadding"
  | "arrowPadding"
  | "anchor"
  | "container"
>;

type NavigationMenuProps<T extends string = string> = Omit<
  NavigationMenuPrimitiveProps<T>,
  "className" | "children"
> & {
  className?: string;
  children?: Children<NavigationMenuState<T>>;
  /** How the panels look: `outline`, `soft` (default) with a fill and no edge, or `bare` with no box. */
  variant?: FieldVariant;
  /**
   * `true` (the default, except in a nested menu) opens every panel in one viewport that resizes and
   * moves to the open trigger; `false` gives each panel its own popup against its trigger. An object
   * is the viewport's placement: `side`, `align`, `sideOffset`, `alignOffset`, `collisionPadding`
   * and `anchor`, where an anchor of the whole bar keeps the dropdown in one place.
   */
  viewport?: boolean | NavViewportOptions;
  /** A line under the open trigger, or under the current page's link while every panel is closed. `{ followHover: true }` also follows the pointer. */
  indicator?: boolean | { followHover?: boolean };
  /**
   * `true` (the default) draws one highlight that glides between the links of a panel as the pointer
   * or the keyboard focus moves, and fades out when it leaves; `false` gives every link a plain
   * background of its own. A person who asks for less motion gets the plain background either way.
   */
  glide?: boolean;
};

/**
 * The main links of a site, grouped into panels that open from a row of triggers, as in a header.
 * Pointing at a trigger opens its panel (`openOnHover={false}` makes it click only), and a press, Enter,
 * Space or the arrow key down opens it too. It follows the disclosure navigation pattern, a `<nav>`
 * of buttons that show lists of links, so Tab moves through everything in order and the arrow keys
 * add to it; the ones along the bar are reversed in RTL pages. Name it with `aria-label`; it has
 * "Main navigation" in the page's language when it has none. Use a `Menu` for actions instead.
 */
function NavigationMenu<T extends string = string>({
  className,
  variant: own,
  viewport,
  indicator = false,
  glide = true,
  orientation,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  ...props
}: NavigationMenuProps<T>) {
  const parent = React.useContext(NavContext);
  const messages = useMessages();
  const { variant, depth } = useFieldLook({ variant: own ?? parent?.variant });
  const nested = parent !== null;
  const withViewport = viewport === undefined ? !nested : viewport !== false;
  const placement = typeof viewport === "object" ? viewport : undefined;
  const vertical = orientation === "vertical";
  const value = React.useMemo<NavContextValue>(
    () => ({
      variant,
      orientation: vertical ? "vertical" : "horizontal",
      viewport: withViewport,
      glide,
    }),
    [variant, vertical, withViewport, glide],
  );
  const extras = (
    <>
      {indicator ? (
        <NavigationMenuIndicatorPrimitive
          followHover={typeof indicator === "object" ? indicator.followHover : undefined}
          className="pointer-events-none absolute bottom-(--active-item-bottom) h-0.5 w-(--active-item-width) rounded-full bg-foreground opacity-0 transition-[inset-inline-start,width,opacity] duration-(--ok-dur-menu) ease-out data-visible:opacity-100 data-[orientation=vertical]:hidden ltr:start-(--active-item-left) rtl:start-(--active-item-right)"
        />
      ) : null}
      {withViewport ? (
        <NavigationMenuViewportPrimitive
          sideOffset={6}
          collisionPadding={8}
          {...placement}
          data-variant={variant}
          className={cn(
            NAV_VIEWPORT,
            NAV_PAD,
            NAV_HL,
            POPUP_LOOK[variant],
            depth && LIT_EDGE[variant],
          )}
        />
      ) : null}
    </>
  );
  return (
    <NavContext.Provider value={value}>
      <NavigationMenuPrimitive<T>
        orientation={orientation}
        data-variant={variant}
        aria-label={
          nested ? ariaLabel : (ariaLabel ?? (labelledBy ? undefined : messages.navigationMenu))
        }
        aria-labelledby={labelledBy}
        {...props}
        className={cn(
          "relative",
          NAV_HL,
          nested ? "flex w-full" : "inline-flex max-w-full",
          className,
        )}
      >
        {around(children, undefined, extras)}
      </NavigationMenuPrimitive>
    </NavContext.Provider>
  );
}

/** The row of top-level items, a list. It takes no props of its own. */
function NavigationMenuList({
  className,
  ...props
}: Omit<React.ComponentProps<typeof NavigationMenuListPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <NavigationMenuListPrimitive
      {...props}
      className={cn(
        "group/list m-0 flex w-full list-none items-center gap-1 p-0 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className,
      )}
    />
  );
}

/**
 * One item of the list: a link, or a trigger with the content it opens. `value` names it for the
 * controlled `value` and the controller; one is made when it is left out. A link and a small
 * trigger side by side in one item is a link that also opens a panel.
 */
function NavigationMenuItem({
  className,
  ...props
}: Omit<React.ComponentProps<typeof NavigationMenuItemPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <NavigationMenuItemPrimitive
      {...props}
      className={cn("relative flex items-center", className)}
    />
  );
}

type NavigationMenuTriggerProps = Omit<
  React.ComponentProps<typeof NavigationMenuTriggerPrimitive>,
  "className"
> & {
  className?: string;
  /** The arrow at the end that turns while the panel is open: it points down in a bar and toward the panel in a vertical menu. On by default. */
  chevron?: boolean;
};

/**
 * The button that opens its item's panel. Pointing at it opens the panel, and so do a press, Enter,
 * Space and the arrow key down, which also moves into it. `disabled` stops it opening. A trigger
 * with only an arrow needs an `aria-label`.
 */
function NavigationMenuTrigger({
  className,
  chevron = true,
  children,
  ...props
}: NavigationMenuTriggerProps) {
  const nav = React.useContext(NavContext);
  const inPanel = React.useContext(PanelContext);
  const look = nav?.variant ?? "outline";
  const vertical = nav?.orientation === "vertical";
  const arrow = chevron ? (
    <Icon
      icon={vertical ? ChevronRightIcon : ChevronDownIcon}
      size={16}
      className={cn(
        "text-muted-foreground transition-[transform,color] duration-(--ok-dur-hover) group-focus-visible/trigger:text-foreground group-data-open/trigger:text-foreground",
        !vertical && "group-data-open/trigger:rotate-180",
      )}
    />
  ) : undefined;
  return (
    <NavigationMenuTriggerPrimitive
      {...(inPanel ? { "data-glide-row": "" } : {})}
      {...props}
      className={cn(
        NAV_ITEM,
        inPanel ? NAV_ITEM_ROW : NAV_ITEM_BAR,
        inPanel ? CONTROL_FOCUS_INSET[look] : CONTROL_FOCUS[look],
        className,
      )}
    >
      {around(children, undefined, arrow)}
    </NavigationMenuTriggerPrimitive>
  );
}

// The bar of a panel follows the row that is pointed at or that has the keyboard focus, whichever
// moved last. It reads rows off the DOM (`data-glide-row`) from events that bubble to the host, so
// links the page draws itself and nested menus work, and it measures with offsets, which a scale
// or a slide of the panel does not change. The first placement after it was hidden has no travel,
// so it fades in where the row is instead of sliding in from where it last was.
function useNavGlide(enabled: boolean) {
  const host = React.useRef<HTMLDivElement>(null);
  const bar = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const root = host.current;
    const glide = bar.current;
    if (!enabled || !root || !glide) return;
    let hovered: HTMLElement | null = null;
    let focused: HTMLElement | null = null;
    let shown: HTMLElement | null = null;
    const rowOf = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      const row = target.closest<HTMLElement>("[data-glide-row]");
      if (!row || row.closest('[data-slot="navigation-menu-glide"]') !== root) return null;
      return row.hasAttribute("data-disabled") ? null : row;
    };
    const place = (row: HTMLElement) => {
      let x = 0;
      let y = 0;
      let node: HTMLElement | null = row;
      while (node && node !== root) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      if (node !== root) return false;
      const rtl = getComputedStyle(root).direction === "rtl";
      const inline = rtl ? root.clientWidth - (x + row.offsetWidth) : x;
      glide.style.translate = `${rtl ? -inline : inline}px ${y}px`;
      glide.style.width = `${row.offsetWidth}px`;
      glide.style.height = `${row.offsetHeight}px`;
      return true;
    };
    const show = (row: HTMLElement | null) => {
      shown = row;
      if (!row) {
        glide.removeAttribute("data-on");
        return;
      }
      const fresh = !glide.hasAttribute("data-on");
      if (fresh) glide.setAttribute("data-instant", "");
      if (!place(row)) {
        glide.removeAttribute("data-on");
        return;
      }
      if (fresh) {
        // Reading the layout commits the position with no travel, then the fade can start.
        void glide.offsetWidth;
        glide.removeAttribute("data-instant");
        glide.setAttribute("data-on", "");
      }
    };
    // A browser fires `pointerover` again when the layout moves under a pointer that is resting,
    // such as a panel sliding in or a row scrolling; while the keyboard has the focus, that is not
    // the person pointing, so a pointer that has not moved leaves the bar where the focus put it.
    let lastX = Number.NaN;
    let lastY = Number.NaN;
    const over = (event: PointerEvent) => {
      const moved = event.screenX !== lastX || event.screenY !== lastY;
      lastX = event.screenX;
      lastY = event.screenY;
      if (event.pointerType === "touch" || (!moved && focused)) return;
      const row = rowOf(event.target);
      if (!row) return;
      hovered = row;
      if (row !== shown) show(row);
    };
    const leave = () => {
      hovered = null;
      show(focused);
    };
    const focusIn = (event: FocusEvent) => {
      const row = rowOf(event.target);
      if (!row || !row.matches(":focus-visible")) return;
      focused = row;
      show(row);
    };
    const focusOut = (event: FocusEvent) => {
      if (rowOf(event.target) !== focused) return;
      focused = null;
      show(hovered);
    };
    const resize = new ResizeObserver(() => {
      if (shown && glide.hasAttribute("data-on")) place(shown);
    });
    resize.observe(root);
    root.addEventListener("pointerover", over);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", focusIn);
    root.addEventListener("focusout", focusOut);
    return () => {
      resize.disconnect();
      root.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", focusIn);
      root.removeEventListener("focusout", focusOut);
    };
  }, [enabled]);
  return { host, bar };
}

// The wrapper of a panel's links that holds the bar. The hook lives here, not in the panel, because
// the panel's content is only in the page while it is open: the listeners need the host to exist.
function NavGlideHost({ glide, children }: { glide: boolean; children?: React.ReactNode }) {
  const { host, bar } = useNavGlide(glide);
  return (
    <div ref={host} data-slot="navigation-menu-glide" className={cn(NAV_GLIDE_HOST, NAV_HL)}>
      {glide ? (
        <span
          ref={bar}
          aria-hidden="true"
          data-slot="navigation-menu-glide-bar"
          className={NAV_GLIDE_BAR}
        />
      ) : null}
      {children}
    </div>
  );
}

type NavigationMenuContentProps = Omit<
  React.ComponentProps<typeof NavigationMenuContentPrimitive>,
  "className" | "children"
> & {
  className?: string;
  children?: Children<NavigationMenuContentState>;
};

/**
 * The panel of an item, with its links. In the viewport it keeps the width and padding of its own,
 * so the viewport takes its size, and it slides in the way the other panel gave way. Without a
 * viewport it is a popup against its trigger and takes `side`, `align`, `sideOffset`,
 * `alignOffset`, `collisionPadding` and `anchor`. `keepMounted` keeps it in the page while closed
 * so crawlers have the links, and `hiddenUntilFound` lets find in page open it. Put the lists of
 * links in it; a nested `NavigationMenu` is a submenu.
 */
function NavigationMenuContent({ className, children, ...props }: NavigationMenuContentProps) {
  const nav = React.useContext(NavContext);
  const variant = nav?.variant ?? "outline";
  const inViewport = nav?.viewport ?? true;
  const glide = nav?.glide ?? true;
  const wrap = (node: React.ReactNode) => (
    <PanelContext.Provider value={true}>
      <NavGlideHost glide={glide}>{node}</NavGlideHost>
    </PanelContext.Provider>
  );
  return (
    <NavigationMenuContentPrimitive
      {...(inViewport ? {} : { sideOffset: 6, collisionPadding: 8 })}
      {...props}
      data-variant={variant}
      className={cn(
        "group/panel",
        NAV_PAD,
        inViewport
          ? NAV_PANEL_IN_VIEWPORT
          : [POPUP, POPUP_LOOK[variant], NAV_PANEL_POPUP].join(" "),
        className,
      )}
    >
      {typeof children === "function"
        ? (state: NavigationMenuContentState) => wrap(children(state))
        : wrap(children)}
    </NavigationMenuContentPrimitive>
  );
}

type NavigationMenuLinkProps = Omit<
  React.ComponentProps<typeof NavigationMenuLinkPrimitive>,
  "className"
> & { className?: string };

/**
 * A link. In a panel it is a row with a title and, in a `data-slot="hint"` element, a hint under
 * it; at the top of the bar it is an item like a trigger. `current` marks the page you are on with
 * `aria-current="page"`. Pressing it closes the menu, like after a route change, unless
 * `closeOnSelect={false}`. Pass your router's link to `render`.
 */
function NavigationMenuLink({ className, ...props }: NavigationMenuLinkProps) {
  const nav = React.useContext(NavContext);
  const inPanel = React.useContext(PanelContext);
  const look = nav?.variant ?? "outline";
  return (
    <NavigationMenuLinkPrimitive
      {...(inPanel ? { "data-glide-row": "" } : {})}
      {...props}
      className={cn(
        inPanel
          ? [NAV_LINK, CONTROL_FOCUS_INSET[look]]
          : [NAV_ITEM, NAV_ITEM_BAR, CONTROL_FOCUS[look]],
        nav?.orientation === "vertical" && !inPanel && "flex-1",
        className,
      )}
    />
  );
}

/**
 * An icon in a link, before its text. Screen readers skip it, and `mirror` flips it in RTL
 * text, for icons that point a way. A panel with an icon in some links lines the others up.
 */
function NavigationMenuLinkIcon({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuLinkIconPrimitive>) {
  return (
    <NavigationMenuLinkIconPrimitive
      {...props}
      className={cn(
        "inline-flex shrink-0 text-muted-foreground [&_svg]:size-4",
        className as string,
      )}
    />
  );
}

export {
  createMenubarController,
  createNavigationMenuController,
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
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
};
export type {
  MenuContentProps,
  MenuData,
  MenuItemProps,
  MenuProps,
  MenubarProps,
  MenuTriggerProps,
  NavigationMenuContentProps,
  NavigationMenuLinkProps,
  NavigationMenuProps,
  NavigationMenuTriggerProps,
};
