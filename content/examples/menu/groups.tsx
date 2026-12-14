"use client";

import { Button } from "@/components/okui/button";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A `MenuGroup` is named by its `MenuGroupLabel`, which the arrow keys skip like a `MenuSeparator`.
// `inset` lines a label or an item up with rows that have an icon or a check.
export default function MenuGroupsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>Account</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuGroupLabel>My account</MenuGroupLabel>
          <MenuItem value="profile" shortcut="mod+p">
            Profile
          </MenuItem>
          <MenuItem value="billing">Billing</MenuItem>
          <MenuItem value="settings" shortcut="mod+,">
            Settings
          </MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>Team</MenuGroupLabel>
          <MenuItem value="members">Members</MenuItem>
          <MenuItem value="invite">Invite people</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem value="sign-out">Sign out</MenuItem>
      </MenuContent>
    </Menu>
  );
}
