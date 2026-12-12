"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// A multi-line field starts at `minRows` lines, grows with its text to `maxRows`, then scrolls.
export default function MentionInputRowsExample() {
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="تعليق"
        fullWidth
        maxRows={6}
        minRows={3}
        placeholder="اكتب تعليقًا، @ للإشارة"
        triggers={[{ char: "@", type: "person", avatars: true, items: people }]}
      />
    </div>
  );
}
