"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// `defaultValue` holds the text and the mentions in it, with their offsets. `removable` draws a
// small button in each mention, and `tokenDeletion` chooses what Backspace does next to one:
// `"whole"` removes it, `"select"` selects it first, and `"revert"` turns it back into text.
export default function MentionInputRemovableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="تعليق"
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
          text: "شكرًا @أحمد الغامدي و@إيمان العتيبي على المراجعة.",
          mentions: [
            { type: "person", id: "ahmad", label: "أحمد الغامدي", start: 6, end: 19 },
            { type: "person", id: "eman", label: "إيمان العتيبي", start: 21, end: 35 },
          ],
        }}
        onMentionsChange={(_, details) => outcome(details.reason)} // @outcome
      />
    </div>
  );
}
