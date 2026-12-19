"use client";

import * as React from "react";

import { Textarea, type FieldTriggerOption, type MentionValue } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// The value is the text as it reads and the mentions in it, each with its `type`, its `id`, its
// label and where it starts and ends in that text. Store the mentions, not only the text, so a
// renamed person still resolves by id.
export default function MentionInputValueExample() {
  const outcome = useOutcome(); // @outcome
  const [value, setValue] = React.useState<MentionValue>({ text: "", mentions: [] });
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="Comment"
        fullWidth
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
        mentions={value}
        onMentionsChange={(next) => {
          setValue(next);
          outcome(next); // @outcome
        }}
      />
    </div>
  );
}
