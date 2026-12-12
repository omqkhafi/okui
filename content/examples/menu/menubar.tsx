"use client";

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Menubar,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A row of menus with one tab stop: Tab enters the bar once, and the arrow keys along it (reversed
// in RTL pages) move between the triggers and, while a menu is open, from menu to menu.
// Once one is open, pointing at another trigger opens that one instead. Each menu is a Menu, so
// shortcuts, checkboxes, radio groups and submenus work as they do there.
export default function MenubarExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menubar aria-label="Application">
      <Menu
        onAction={outcome} // @outcome
      >
        <MenuTrigger>File</MenuTrigger>
        <MenuContent>
          <MenuItem value="new-tab" shortcut="mod+t">
            New tab
          </MenuItem>
          <MenuItem value="new-window" shortcut="mod+n">
            New window
          </MenuItem>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Share</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem value="email-link">Email link</MenuItem>
              <MenuItem value="messages">Messages</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuItem value="print" shortcut="mod+p">
            Print…
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>Edit</MenuTrigger>
        <MenuContent>
          <MenuItem value="undo" shortcut="mod+z">
            Undo
          </MenuItem>
          <MenuItem value="redo" shortcut="mod+shift+z">
            Redo
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="cut" shortcut="mod+x">
            Cut
          </MenuItem>
          <MenuItem value="copy" shortcut="mod+c">
            Copy
          </MenuItem>
          <MenuItem value="paste" shortcut="mod+v" disabled>
            Paste
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem value="toolbar" defaultChecked>
            Toolbar
          </MenuCheckboxItem>
          <MenuCheckboxItem value="sidebar">Sidebar</MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup name="appearance" defaultValue="system">
            <MenuGroupLabel>Appearance</MenuGroupLabel>
            <MenuRadioItem value="light">Light</MenuRadioItem>
            <MenuRadioItem value="dark">Dark</MenuRadioItem>
            <MenuRadioItem value="system">System</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
    </Menubar>
  );
}
