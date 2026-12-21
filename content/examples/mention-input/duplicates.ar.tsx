"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// By default someone can be mentioned once, and a chosen suggestion is disabled. `allowDuplicates`
// lets the same one be mentioned again.
export default function MentionInputDuplicatesExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="رسالة"
        allowDuplicates
        fullWidth
        placeholder="يمكن ذكر الشخص نفسه مرتين"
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
