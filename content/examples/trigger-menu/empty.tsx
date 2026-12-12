"use client";

import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuList,
} from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

// Rendering a `TriggerMenuEmpty` keeps the list open when nothing matches, with its message.
// Without one the list closes, and typing on or deleting back opens it again.
export default function TriggerMenuEmptyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-empty">Message</Label>
      <TriggerMenu
        triggers={[{ char: "@", items: people }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput id="trigger-menu-empty" fullWidth placeholder="Type @zzz" />
        <TriggerMenuContent>
          <TriggerMenuEmpty>No one found</TriggerMenuEmpty>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  );
}
