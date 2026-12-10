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

// `multiline={false}` is one line, as an Input is: it never adds a line, Enter submits (or chooses,
// while a list is open and an arrow key has highlighted a suggestion), and a long text scrolls.
export default function MentionInputSingleLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="رد"
        fullWidth
        multiline={false}
        placeholder="اكتب ردًا واضغط Enter"
        triggers={[{ char: "@", type: "person", avatars: true, items: people }]}
        onSubmit={outcome} // @outcome
      />
    </div>
  );
}
