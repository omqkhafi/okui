"use client";

import { Label } from "@/components/okui/label";
import { Textarea, type TriggerMenuData } from "@/components/okui/textarea";
import { UsersIcon } from "@/lib/okui/icons/users";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik", disabled: true },
];

// `spaces`, `pattern` and `maxLength` decide what a query may hold, `filter` how it narrows the
// items, and `insertText` what replaces the trigger and the query. Hints, groups and a disabled
// row are data: the list draws them for you.
const items: TriggerMenuData = [
  {
    type: "group",
    label: "People",
    items: people.map((person) => ({
      ...person,
      hint: person.disabled ? "Deactivated" : `@${person.value}`,
    })),
  },
  { type: "separator" },
  {
    value: "here",
    label: "here",
    keywords: ["everyone", "channel"],
    icon: UsersIcon,
  },
];

const mention = {
  char: "@",
  spaces: 2,
  maxLength: 30,
  pattern: /[\p{L}\p{M}.'-]/u,
  filter: "startsWith" as const,
  insertText: (item: { label: string }) => `@${item.label.split(" ")[0]} `,
  items,
};

export default function TriggerMenuCustomItemsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-custom">Message</Label>
      <Textarea
        id="trigger-menu-custom"
        fullWidth
        placeholder="Type @ and a first name"
        triggers={[mention]}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}
