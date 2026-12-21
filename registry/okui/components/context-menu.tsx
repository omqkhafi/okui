// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import {
  createMenuController,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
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
  type MenuContentProps,
  type MenuData,
  type MenuItemProps,
  type MenuProps,
} from "@/components/okui/menu";
import { cn } from "@/lib/utils";

// A Context Menu is the Menu opened at the pointer: a secondary click, a long press, or Shift+F10 on
// the area. It is the same list of actions, always a popup (never a sheet), with the same rows,
// overlay surface and motion. The dedicated names match a shadcn Context Menu; the parts are Menu's.

/** The props of a Context Menu: those of Menu, without `presentation`, which is always a popup. */
export type ContextMenuProps = Omit<MenuProps, "presentation">;

/** The props of the area that opens a Context Menu. */
export type ContextMenuTriggerProps = React.ComponentProps<typeof MenuContextTrigger>;

/** The props of the popup. */
export type ContextMenuContentProps<Payload = unknown> = MenuContentProps<Payload>;

/** The props of a plain item. */
export type ContextMenuItemProps = MenuItemProps;

/** The menu as data, the same shape Menu takes. */
export type ContextMenuData = MenuData;

/**
 * A list of actions opened at the pointer. It is a Menu that is always a popup: a context menu
 * never becomes a bottom sheet. Put a `ContextMenuTrigger` and a `ContextMenuContent` in it.
 */
function ContextMenu(props: ContextMenuProps) {
  return <Menu {...props} presentation="popover" />;
}

/**
 * The area that opens the menu at the pointer on a secondary click or a long press, and on Shift+F10
 * or the context-menu key while it has focus. `tabIndex` defaults to `0` so the keyboard can reach
 * it. It has no box of its own: give it the look of the thing it wraps. `disabled` leaves the
 * browser's own menu.
 */
function ContextMenuTrigger({ className, tabIndex = 0, ...props }: ContextMenuTriggerProps) {
  return (
    <MenuContextTrigger tabIndex={tabIndex} className={cn("ok-focus-ring", className)} {...props} />
  );
}

/** The popup. It opens with its corner at the pointer; leave the arrow out of a context menu. */
const ContextMenuContent = MenuContent;

/** A command. `shortcut` draws the keys, `destructive` marks an action that needs a person. */
const ContextMenuItem = MenuItem;

/** A setting that toggles and keeps the menu open. */
const ContextMenuCheckboxItem = MenuCheckboxItem;

/** A group of exclusive choices. */
const ContextMenuRadioGroup = MenuRadioGroup;

/** One choice in a `ContextMenuRadioGroup`. */
const ContextMenuRadioItem = MenuRadioItem;

/** Holds an icon. Screen readers and typeahead skip it. */
const ContextMenuItemIcon = MenuItemIcon;

/** The check or the dot of a checkbox or radio item. */
const ContextMenuItemIndicator = MenuItemIndicator;

/** Groups items under a heading. */
const ContextMenuGroup = MenuGroup;

/** Names a group. The arrow keys skip it. */
const ContextMenuGroupLabel = MenuGroupLabel;

/** Names a group. The same part as `ContextMenuGroupLabel`. */
const ContextMenuLabel = MenuGroupLabel;

/** A line between items or groups. The arrow keys skip it. */
const ContextMenuSeparator = MenuSeparator;

/** A nested menu. */
const ContextMenuSub = MenuSub;

/** Opens a nested menu. */
const ContextMenuSubTrigger = MenuSubTrigger;

/** The popup of a nested menu. */
const ContextMenuSubContent = MenuSubContent;

/** Draws a `ContextMenuData` array with these parts. */
const ContextMenuItems = MenuItems;

/**
 * Opens, closes and inspects a Context Menu from anywhere, and connects triggers outside it.
 * The same controller as Menu.
 */
const createContextMenuController = createMenuController;

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuItemIcon,
  ContextMenuItemIndicator,
  ContextMenuItems,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  createContextMenuController,
};
