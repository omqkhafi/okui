"use client";

import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuInput,
  type TriggerMenuData,
} from "@/components/okui/trigger-menu";
import { MegaphoneIcon } from "@/lib/okui/icons/megaphone";
import { UsersIcon } from "@/lib/okui/icons/users";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The items as data: items, plain strings, groups and separators. OKUI reads `icon`, `mirror` and
// `hint` from each item as well, and draws the rows, the groups and the separators for you.
const items: TriggerMenuData = [
  {
    type: "group",
    label: "People",
    items: [
      { value: "hollis", label: "Hollis Grant", hint: "@hollis" },
      { value: "ines", label: "Inès Moreau", hint: "@ines" },
      { value: "kofi", label: "Kofi Mensah", hint: "@kofi" },
      { value: "wren", label: "Wren Takahashi", hint: "@wren" },
    ],
  },
  { type: "separator" },
  { value: "team", label: "Design team", icon: UsersIcon, keywords: ["group", "designers"] },
  { value: "all", label: "Everyone", icon: MegaphoneIcon, hint: "Notifies 24 people" },
];

export default function TriggerMenuDataExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-data">Message</Label>
      <TriggerMenu
        triggers={[{ char: "@", items }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput id="trigger-menu-data" fullWidth placeholder="Type @ to mention" />
      </TriggerMenu>
    </div>
  );
}
