"use client";

import { useState } from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TagInputBasicExample() {
  const outcome = useOutcome(); // @outcome
  const [topics, setTopics] = useState(["تصميم", "حركة"]);
  return (
    <Field>
      <FieldLabel>المواضيع</FieldLabel>
      <TagInput
        value={topics}
        onValueChange={(next) => {
          setTopics(next);
          outcome(next); // @outcome
        }}
        placeholder="أضف موضوعًا"
      />
      <FieldDescription>اضغط Enter أو اكتب فاصلة لإضافة وسم.</FieldDescription>
    </Field>
  );
}
