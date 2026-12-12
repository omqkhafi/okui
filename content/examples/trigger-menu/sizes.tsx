"use client";

import { Label } from "@/components/okui/label";
import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

// `size` is set once on the TriggerMenu: it gives the field its height and the rows of the list
// theirs, with the text of each, from `xs` to `2xl`.
export default function TriggerMenuSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {(["sm", "default", "xl"] as const).map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <Label htmlFor={`trigger-menu-size-${size}`}>{size}</Label>
          <TriggerMenu
            size={size}
            triggers={[{ char: "@", items: people }]}
            onSelect={outcome} // @outcome
          >
            <TriggerMenuInput
              id={`trigger-menu-size-${size}`}
              multiline={false}
              fullWidth
              placeholder="Type @"
            />
          </TriggerMenu>
        </div>
      ))}
    </div>
  );
}
