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
      <MenuTrigger render={<Button variant="secondary" />}>اللوحة</MenuTrigger>
      <MenuContent>
        <MenuRadioGroup
          name="position"
          defaultValue="bottom"
          onValueChange={(value) => outcome(value, "position")} // @outcome
        >
          <MenuGroupLabel>الموضع</MenuGroupLabel>
          <MenuRadioItem value="top">أعلى</MenuRadioItem>
          <MenuRadioItem value="bottom">أسفل</MenuRadioItem>
          <MenuRadioItem value="end">النهاية</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSeparator />
        <MenuRadioGroup
          name="density"
          defaultValue="comfortable"
          onValueChange={(value) => outcome(value, "density")} // @outcome
        >
          <MenuGroupLabel>الكثافة</MenuGroupLabel>
          <MenuRadioItem value="compact">مضغوطة</MenuRadioItem>
          <MenuRadioItem value="comfortable">مريحة</MenuRadioItem>
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
