"use client";

import { Textarea } from "@/components/okui/textarea";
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
      <Textarea
        aria-label="Message"
        fullWidth
        placeholder="Type @ to mention someone"
        triggers={[{ char: "@", items: people }]}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}
