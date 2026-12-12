"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// The same three looks as every field: `outline`, `soft` and `bare`. `focusRing` adds the soft
// halo while the field has the keyboard focus. The list that opens follows the look of the field.
export default function MentionInputVariantsExample() {
  const triggers = [{ char: "@", type: "person", avatars: true, items: people }];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <MentionInput aria-label="Outline" fullWidth placeholder="Outline" triggers={triggers} />
      <MentionInput
        aria-label="Soft"
        fullWidth
        placeholder="Soft"
        variant="soft"
        triggers={triggers}
      />
      <MentionInput
        aria-label="Bare"
        fullWidth
        placeholder="Bare"
        variant="bare"
        triggers={triggers}
      />
      <MentionInput
        aria-label="Outline with a focus ring"
        fullWidth
        focusRing
        placeholder="Outline with a focus ring"
        triggers={triggers}
      />
    </div>
  );
}
