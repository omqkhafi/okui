"use client";

import * as React from "react";
import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
];

function Option({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

// A bare field is the text alone, and while it has the focus it shows the caret and nothing else. Use
// that only where the place shows the text is editable; elsewhere give it `focusLine` (a line under
// the text) or `focusRing` (a rounded box and its halo), or use `soft`.
export default function MentionInputBareFocusExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Option label="المؤشر فقط">
        <Textarea
          variant="bare"
          fullWidth
          aria-label="تعليق"
          placeholder="اكتب تعليقًا، @ للإشارة"
          triggers={[
            {
              char: "@",
              insert: "token",
              type: "person",
              items: people,
            },
          ]}
        />
      </Option>
      <Option label="مع خط">
        <Textarea
          variant="bare"
          focusLine
          fullWidth
          aria-label="تعليق"
          placeholder="اكتب تعليقًا، @ للإشارة"
          triggers={[
            {
              char: "@",
              insert: "token",
              type: "person",
              items: people,
            },
          ]}
        />
      </Option>
      <Option label="مع حلقة">
        <Textarea
          variant="bare"
          focusRing
          fullWidth
          aria-label="تعليق"
          placeholder="اكتب تعليقًا، @ للإشارة"
          triggers={[
            {
              char: "@",
              insert: "token",
              type: "person",
              items: people,
            },
          ]}
        />
      </Option>
    </div>
  );
}
