"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "asma", label: "أسماء الشهري" },
  { value: "amna", label: "آمنة الدوسري" },
  { value: "ibrahim", label: "إبراهيم القحطاني" },
];

// Typing narrows the way a Command does: case, accents, Arabic diacritics and tatweel are ignored,
// and every alef and hamza counts as one letter. A name written with its marks is found without
// them. `filter` on a trigger chooses `"contains"`, `"startsWith"` or a function of your own.
export default function MentionInputFilterExample() {
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="رسالة"
        fullWidth
        placeholder="اكتب @احمد أو @ايمان"
        triggers={[{ char: "@", type: "person", items: people }]}
      />
    </div>
  );
}
