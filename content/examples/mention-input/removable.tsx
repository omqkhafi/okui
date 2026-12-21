"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// `defaultValue` holds the text and the mentions in it, with their offsets. `removable` draws a
// small button in each mention, and `tokenDeletion` chooses what Backspace does next to one:
// `"whole"` removes it, `"select"` selects it first, and `"revert"` turns it back into text.
export default function MentionInputRemovableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="Comment"
        fullWidth
        removable
        tokenDeletion="select"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
        defaultMentions={{
          text: "Thanks @Maya Chen and @Theo Park for the review.",
          mentions: [
            { type: "person", id: "maya", label: "Maya Chen", start: 7, end: 17 },
            { type: "person", id: "theo", label: "Theo Park", start: 22, end: 32 },
          ],
        }}
        onMentionsChange={(_, details) => outcome(details.reason)} // @outcome
      />
    </div>
  );
}
