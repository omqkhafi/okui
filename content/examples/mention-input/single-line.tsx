"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: MentionOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// `multiline={false}` is one line, as an Input is: it never adds a line, Enter submits (or chooses,
// while a list is open and an arrow key has highlighted a suggestion), and a long text scrolls.
export default function MentionInputSingleLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="Reply"
        fullWidth
        multiline={false}
        placeholder="Reply and press Enter"
        triggers={[{ char: "@", type: "person", avatars: true, items: people }]}
        onSubmit={outcome} // @outcome
      />
    </div>
  );
}
