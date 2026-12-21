"use client";

import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

// `variant` is set once on the Textarea and draws the field: `soft` is a fill with no edge and
// `bare` the text alone. The list that opens is the same for both. `focusRing` adds the soft halo
// while the field has the keyboard focus.
export default function TriggerMenuVariantsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {(["soft", "bare"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <Label htmlFor={`trigger-menu-${variant}`}>{variant}</Label>
          <Textarea
            id={`trigger-menu-${variant}`}
            fullWidth
            placeholder="Type @"
            variant={variant}
            focusRing={variant === "soft"}
            triggers={[{ char: "@", items: people }]}
            onSelect={outcome} // @outcome
          />
        </div>
      ))}
    </div>
  );
}
