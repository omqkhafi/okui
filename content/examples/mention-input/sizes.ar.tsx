"use client";

import { Input, type FieldTriggerOption } from "@/components/okui/input";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// `size` gives the field its height and the rows of the list their own, with the text, from `xs`
// to `2xl`. One line is the height of an Input of the same size.
export default function MentionInputSizesExample() {
  const triggers = [
    { char: "@", insert: "token" as const, type: "person", avatars: true, items: people },
  ];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <Input
          key={size}
          aria-label={size}
          fullWidth
          placeholder={size}
          size={size}
          triggers={triggers}
        />
      ))}
    </div>
  );
}
