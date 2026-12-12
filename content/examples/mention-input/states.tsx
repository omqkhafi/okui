"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

const value = {
  text: "Thanks @Maya Chen and @Theo Park for the review.",
  mentions: [
    { type: "person", id: "maya", label: "Maya Chen", start: 7, end: 17 },
    { type: "person", id: "theo", label: "Theo Park", start: 22, end: 32 },
  ],
};

// A disabled field cannot be focused or changed and is not submitted. A read-only one can be
// focused and copied from but not changed. `aria-invalid` draws the error edge, as on every field.
export default function MentionInputStatesExample() {
  const triggers = [{ char: "@", type: "person", avatars: true, items: people }];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <MentionInput
        aria-label="Disabled"
        disabled
        fullWidth
        defaultValue={value}
        triggers={triggers}
      />
      <MentionInput
        aria-label="Read-only"
        readOnly
        fullWidth
        defaultValue={value}
        triggers={triggers}
      />
      <MentionInput
        aria-label="Invalid"
        aria-invalid="true"
        fullWidth
        placeholder="Invalid"
        triggers={triggers}
      />
    </div>
  );
}
