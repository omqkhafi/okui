"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

const value = {
  text: "شكرًا @أحمد الغامدي و@إيمان العتيبي على المراجعة.",
  mentions: [
    { type: "person", id: "ahmad", label: "أحمد الغامدي", start: 6, end: 19 },
    { type: "person", id: "eman", label: "إيمان العتيبي", start: 21, end: 35 },
  ],
};

// A disabled field cannot be focused or changed and is not submitted. A read-only one can be
// focused and copied from but not changed. `aria-invalid` draws the error edge, as on every field.
export default function MentionInputStatesExample() {
  const triggers = [
    { char: "@", insert: "token" as const, type: "person", avatars: true, items: people },
  ];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Textarea aria-label="معطّل" disabled fullWidth defaultMentions={value} triggers={triggers} />
      <Textarea
        aria-label="للقراءة فقط"
        readOnly
        fullWidth
        defaultMentions={value}
        triggers={triggers}
      />
      <Textarea
        aria-label="غير صالح"
        aria-invalid="true"
        fullWidth
        placeholder="غير صالح"
        triggers={triggers}
      />
    </div>
  );
}
