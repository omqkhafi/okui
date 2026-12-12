"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: MentionOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// Typing `@` opens the people at the caret and narrows them as the name is typed. Enter, Tab or a
// click turns the highlighted one into a mention: one piece that is removed with a single
// Backspace, and that the arrow keys step over.
export default function MentionInputBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="تعليق"
        fullWidth
        placeholder="اكتب تعليقًا، @ للإشارة"
        triggers={[{ char: "@", type: "person", avatars: true, items: people }]}
        onValueChange={outcome} // @outcome
      />
    </div>
  );
}
