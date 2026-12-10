"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "Engineer" },
  { value: "maya", label: "Maya Chen", description: "Design lead" },
];

// The field follows what is typed, as a Textarea does, and a mention is an isolated run: an Arabic
// name inside English text, or a Latin one inside Arabic, keeps its own letter order and does not
// pull the words around it.
export default function MentionInputDirectionExample() {
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="Comment"
        fullWidth
        defaultValue={{
          text: "Please ask @أحمد الغامدي to look at the plan.",
          mentions: [{ type: "person", id: "ahmad", label: "أحمد الغامدي", start: 11, end: 24 }],
        }}
        triggers={[{ char: "@", type: "person", avatars: true, items: people }]}
      />
    </div>
  );
}
