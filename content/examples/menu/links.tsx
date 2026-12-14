"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/okui/menu";

// Render an item as a link with `render`. Enter follows it like a click, with the link's own target
// and modifier keys, and the item keeps its place in the arrow-key order.
export default function MenuLinksExample() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Resources</MenuTrigger>
      <MenuContent>
        <MenuItem render={<a href="#docs" />}>Documentation</MenuItem>
        <MenuItem render={<a href="#changelog" />}>Changelog</MenuItem>
        <MenuSeparator />
        <MenuItem render={<a href="#support" />}>Contact support</MenuItem>
      </MenuContent>
    </Menu>
  );
}
