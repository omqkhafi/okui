"use client";

import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

// Typing `@` opens the people at the caret and narrows them as the name is typed. Enter or Tab
// inserts the highlighted one, with a space after it, and focus never leaves the field.
export default function TriggerMenuBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <TriggerMenu
        triggers={[{ char: "@", items: people }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput aria-label="Message" fullWidth placeholder="Type @ to mention someone" />
      </TriggerMenu>
    </div>
  );
}
