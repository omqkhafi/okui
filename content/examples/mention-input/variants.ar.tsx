"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// The two looks of every field: `soft` and `bare`. `focusRing` adds the soft halo while the field has
// the keyboard focus, and `focusLine` a line under a bare one. The list that opens is the same for both.
export default function MentionInputVariantsExample() {
  const triggers = [{ char: "@", type: "person", avatars: true, items: people }];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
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
        focusLine
        triggers={triggers}
      />
      <MentionInput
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
