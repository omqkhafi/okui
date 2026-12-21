"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "maya", label: "Maya Chen", description: "قائدة التصميم" },
];

// The field follows what is typed, as a Textarea does, and a mention is an isolated run: an Arabic
// name inside English text, or a Latin one inside Arabic, keeps its own letter order and does not
// pull the words around it.
export default function MentionInputDirectionExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="تعليق"
        fullWidth
        defaultMentions={{
          text: "من فضلك اطلب من @Maya Chen مراجعة الخطة.",
          mentions: [{ type: "person", id: "maya", label: "Maya Chen", start: 16, end: 26 }],
        }}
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
