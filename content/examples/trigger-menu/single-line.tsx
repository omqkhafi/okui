"use client";

import { Label } from "@/components/okui/label";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

// `triggers` on an Input makes it a combobox that says whether the list is open.
// Enter often submits a form in one line, so nothing is highlighted until an arrow key moves
// there (`autoHighlight={false}`), and the arrows stop at the ends of the list (`loop={false}`).
export default function TriggerMenuSingleLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-line">Task</Label>
      <Input
        id="trigger-menu-line"
        fullWidth
        placeholder="Type @ to assign someone"
        triggers={[{ char: "@", items: people }]}
        autoHighlight={false}
        loop={false}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}
