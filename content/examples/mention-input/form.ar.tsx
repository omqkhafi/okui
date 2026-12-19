"use client";

import { Button } from "@/components/okui/button";
import * as React from "react";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// With a `name` the field submits its text, and `required` blocks an empty one. Each mention is
// written as `[@label](type:id)`, so the server gets the ids. A `codec` changes the format.
export default function MentionInputFormExample() {
  const [sent, setSent] = React.useState("");
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("comment") ?? ""));
      }}
    >
      <Textarea
        aria-label="تعليق"
        fullWidth
        name="comment"
        placeholder="اكتب تعليقًا، @ للإشارة"
        required
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm">
          إرسال
        </Button>
      </div>
      {sent ? (
        <p dir="auto" className="text-sm break-all text-muted-foreground">
          {sent}
        </p>
      ) : null}
    </form>
  );
}
