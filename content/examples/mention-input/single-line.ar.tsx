"use client";

import { Input, type FieldTriggerOption } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// An Input is one line: it never adds a line, Enter submits (or chooses, while a list is open and
// an arrow key has highlighted a suggestion), and a long text scrolls.
export default function MentionInputSingleLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Input
        aria-label="رد"
        fullWidth
        placeholder="اكتب ردًا واضغط Enter"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
        onSubmit={outcome} // @outcome
      />
    </div>
  );
}
