"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger, Menubar } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `loop={false}` stops the arrow keys at the first and last menu. A disabled trigger stays focusable
// with `aria-disabled`, so people can find it, and pointing at it closes the open menu and opens
// nothing. `disabled` on the bar does that for every trigger and keeps the tab stop.
export default function MenubarOptionsExample() {
  const outcome = useOutcome(); // @outcome
  const [disabled, setDisabled] = React.useState(false);
  return (
    <div className="flex flex-col items-start gap-3">
      <Menubar loop={false} disabled={disabled} aria-label="Application">
        <Menu
          onAction={outcome} // @outcome
        >
          <MenuTrigger>File</MenuTrigger>
          <MenuContent>
            <MenuItem value="new">New</MenuItem>
            <MenuItem value="open">Open…</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger disabled>Share (disabled)</MenuTrigger>
          <MenuContent>
            <MenuItem value="link">Copy link</MenuItem>
          </MenuContent>
        </Menu>
        <Menu
          onAction={outcome} // @outcome
        >
          <MenuTrigger>Help</MenuTrigger>
          <MenuContent>
            <MenuItem value="docs">Documentation</MenuItem>
            <MenuItem value="about">About</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>
      <Button variant="secondary" size="sm" onClick={() => setDisabled((value) => !value)}>
        {disabled ? "Enable the bar" : "Disable the bar"}
      </Button>
    </div>
  );
}
