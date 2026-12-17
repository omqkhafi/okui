"use client";

import { Menu, MenuContent, MenuItem, MenuTrigger, Menubar } from "@/components/okui/menu";

const sizes = ["sm", "default", "lg"] as const;

// The triggers of a bar are on the control ladder: each is as tall as a Button of the same `size`
// (`xs` to `2xl`). `surface="bare"` takes the fill off the bar and keeps the triggers.
export default function MenubarSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {sizes.map((size) => (
        <Menubar key={size} size={size} aria-label={size}>
          <Menu>
            <MenuTrigger>File</MenuTrigger>
            <MenuContent>
              <MenuItem value="new">New</MenuItem>
              <MenuItem value="open">Open…</MenuItem>
            </MenuContent>
          </Menu>
          <Menu>
            <MenuTrigger>Edit</MenuTrigger>
            <MenuContent>
              <MenuItem value="undo">Undo</MenuItem>
              <MenuItem value="redo">Redo</MenuItem>
            </MenuContent>
          </Menu>
        </Menubar>
      ))}
      <Menubar surface="bare" aria-label="bare">
        <Menu>
          <MenuTrigger>View</MenuTrigger>
          <MenuContent>
            <MenuItem value="zoom">Zoom</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger>Help</MenuTrigger>
          <MenuContent>
            <MenuItem value="docs">Documentation</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>
    </div>
  );
}
