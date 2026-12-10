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

// Typing `@` opens the people at the caret and narrows them as the name is typed. Enter, Tab or a
// click turns the highlighted one into a mention: one piece that is removed with a single
// Backspace, and that the arrow keys step over.
export default function MentionInputBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="Comment"
        fullWidth
        placeholder="Write a comment, @ to mention"
        triggers={[{ char: "@", type: "person", avatars: true, items: people }]}
        onValueChange={outcome} // @outcome
      />
    </div>
  );
}
