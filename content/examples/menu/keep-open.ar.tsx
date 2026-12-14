"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Plain items close the menu and checkbox and radio items keep it open. `closeOnSelect` changes
// either, and `onSelect` can call `event.preventDefault()` to keep it open for one action.
export default function MenuKeepOpenExample() {
  const outcome = useOutcome(); // @outcome
  const [zoom, setZoom] = React.useState(100);
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>التكبير {zoom}%</MenuTrigger>
      <MenuContent>
        <MenuItem
          closeOnSelect={false}
          onSelect={() => {
            setZoom((value) => value + 10);
            outcome(zoom + 10); // @outcome
          }}
        >
          تكبير
        </MenuItem>
        <MenuItem
          closeOnSelect={false}
          onSelect={() => {
            setZoom((value) => value - 10);
            outcome(zoom - 10); // @outcome
          }}
        >
          تصغير
        </MenuItem>
        <MenuItem
          onSelect={() => {
            setZoom(100);
            outcome(100); // @outcome
          }}
        >
          إعادة إلى 100%
        </MenuItem>
        <MenuSeparator />
        <MenuCheckboxItem value="fit" closeOnSelect>
          ملاءمة النافذة
        </MenuCheckboxItem>
      </MenuContent>
    </Menu>
  );
}
