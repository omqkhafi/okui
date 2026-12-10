"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// By default someone can be mentioned once, and a chosen suggestion is disabled. `allowDuplicates`
// lets the same one be mentioned again.
export default function MentionInputDuplicatesExample() {
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="Message"
        allowDuplicates
        fullWidth
        placeholder="The same person can be mentioned twice"
        triggers={[{ char: "@", type: "person", avatars: true, items: people }]}
      />
    </div>
  );
}
