"use client";

import { Input, type FieldTriggerOption } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// An Input is one line: it never adds a line, Enter submits (or chooses, while a list is open and
// an arrow key has highlighted a suggestion), and a long text scrolls.
export default function MentionInputSingleLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Input
        aria-label="Reply"
        fullWidth
        placeholder="Reply and press Enter"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
        onSubmit={outcome} // @outcome
      />
    </div>
  );
}
