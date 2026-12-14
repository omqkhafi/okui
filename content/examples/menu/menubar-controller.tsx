"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  createMenubarController,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Menubar,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A controller moves focus into the bar and closes its open menu from anywhere. Here a button does
// it; an application would connect a shortcut such as Alt+M to `focus()`.
export default function MenubarControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [menubar] = React.useState(() => createMenubarController());
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Menubar controller={menubar} aria-label="Application">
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
          </MenuContent>
        </Menu>
      </Menubar>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          menubar.focus();
          outcome("focus"); // @outcome
        }}
      >
        Focus the bar
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          outcome(menubar.close()); // @outcome
        }}
      >
        Close the open menu
      </Button>
    </div>
  );
}
