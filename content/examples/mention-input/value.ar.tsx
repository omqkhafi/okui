"use client";

import * as React from "react";

import { Textarea, type FieldTriggerOption, type MentionValue } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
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
        aria-label="تعليق"
        fullWidth
        placeholder="اكتب تعليقًا، @ للإشارة"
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
