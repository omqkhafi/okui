"use client";

import { Button } from "@/components/okui/button";
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Radio items choose one value in their group and keep the menu open. `defaultValue` starts one
// chosen, and `value` with `onValueChange` controls the group. A dot marks the chosen one.
export default function MenuRadioGroupExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Panel</MenuTrigger>
      <MenuContent>
        <MenuRadioGroup
          name="position"
          defaultValue="bottom"
          onValueChange={(value) => outcome(value, "position")} // @outcome
        >
          <MenuGroupLabel>Position</MenuGroupLabel>
          <MenuRadioItem value="top">Top</MenuRadioItem>
          <MenuRadioItem value="bottom">Bottom</MenuRadioItem>
          <MenuRadioItem value="end">End</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSeparator />
        <MenuRadioGroup
          name="density"
          defaultValue="comfortable"
          onValueChange={(value) => outcome(value, "density")} // @outcome
        >
          <MenuGroupLabel>Density</MenuGroupLabel>
          <MenuRadioItem value="compact">Compact</MenuRadioItem>
          <MenuRadioItem value="comfortable">Comfortable</MenuRadioItem>
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
