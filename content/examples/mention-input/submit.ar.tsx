"use client";

import { Button } from "@/components/okui/button";
import * as React from "react";

import {
  Textarea,
  createMentionController,
  serializeMentions,
  toMentionValue,
  type FieldTriggerOption,
  type MentionValue,
} from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// Enter submits and Shift+Enter adds a line, unless a list is open: then Enter chooses. A
// controller reads the field from the button and clears it. `serializeMentions` writes each
// mention as `[@label](type:id)`, which is what to store.
export default function MentionInputSubmitExample() {
  const [input] = React.useState(createMentionController);
  const [posted, setPosted] = React.useState("");
  function post(value: MentionValue) {
    if (!value.text.trim()) return;
    setPosted(serializeMentions(value));
    input.clear();
  }
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea
        aria-label="تعليق"
        controller={input}
        fullWidth
        placeholder="اضغط Enter للنشر"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
        onSubmit={post}
      />
      <div className="flex justify-end">
        <Button size="sm" onClick={() => post(toMentionValue(input.getValue()))}>
          نشر
        </Button>
      </div>
      {posted ? (
        <p dir="auto" className="text-sm break-all text-muted-foreground">
          {posted}
        </p>
      ) : null}
    </div>
  );
}
