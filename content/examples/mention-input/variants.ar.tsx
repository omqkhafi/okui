"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// The same three looks as every field: `outline`, `soft` and `bare`. `focusRing` adds the soft
// halo while the field has the keyboard focus. The list that opens follows the look of the field.
export default function MentionInputVariantsExample() {
  const triggers = [{ char: "@", type: "person", avatars: true, items: people }];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <MentionInput aria-label="مخطط" fullWidth placeholder="مخطط" triggers={triggers} />
      <MentionInput
        aria-label="ناعم"
        fullWidth
        placeholder="ناعم"
        variant="soft"
        triggers={triggers}
      />
      <MentionInput
        aria-label="بلا إطار"
        fullWidth
        placeholder="بلا إطار"
        variant="bare"
        triggers={triggers}
      />
      <MentionInput
        aria-label="مخطط مع حلقة تركيز"
        fullWidth
        focusRing
        placeholder="مخطط مع حلقة تركيز"
        triggers={triggers}
      />
    </div>
  );
}
