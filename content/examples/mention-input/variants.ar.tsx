"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// The two looks of every field: `soft` and `bare`. `focusRing` adds the soft halo while the field has
// the keyboard focus, and `focusLine` a line under a bare one. The list that opens is the same for both.
export default function MentionInputVariantsExample() {
  const triggers = [
    { char: "@", insert: "token" as const, type: "person", avatars: true, items: people },
  ];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Textarea aria-label="ناعم" fullWidth placeholder="ناعم" variant="soft" triggers={triggers} />
      <Textarea
        aria-label="بلا إطار"
        fullWidth
        placeholder="بلا إطار"
        variant="bare"
        focusLine
        triggers={triggers}
      />
      <Textarea
        aria-label="ناعم مع حلقة تركيز"
        fullWidth
        variant="soft"
        focusRing
        placeholder="ناعم مع حلقة تركيز"
        triggers={triggers}
      />
    </div>
  );
}
