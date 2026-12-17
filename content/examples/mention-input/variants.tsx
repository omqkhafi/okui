"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// The two looks of every field: `soft` and `bare`. `focusRing` adds the soft halo while the field has
// the keyboard focus, and `focusLine` a line under a bare one. The list that opens is the same for both.
export default function MentionInputVariantsExample() {
  const triggers = [{ char: "@", type: "person", avatars: true, items: people }];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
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
        focusLine
        triggers={triggers}
      />
      <MentionInput
        aria-label="Soft with a focus ring"
        fullWidth
        variant="soft"
        focusRing
        placeholder="Soft with a focus ring"
        triggers={triggers}
      />
    </div>
  );
}
