"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// A multi-line field starts at `minRows` lines, grows with its text to `maxRows`, then scrolls.
export default function MentionInputRowsExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="Comment"
        fullWidth
        maxRows={6}
        minRows={3}
        placeholder="Write a comment, @ to mention"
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
