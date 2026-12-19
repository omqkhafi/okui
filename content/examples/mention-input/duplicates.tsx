"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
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
      <Textarea
        aria-label="Message"
        allowDuplicates
        fullWidth
        placeholder="The same person can be mentioned twice"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
      />
    </div>
  );
}
