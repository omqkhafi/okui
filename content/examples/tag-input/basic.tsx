"use client";

import { useState } from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TagInputBasicExample() {
  const outcome = useOutcome(); // @outcome
  const [topics, setTopics] = useState(["design", "motion"]);
  return (
    <Field>
      <FieldLabel>Topics</FieldLabel>
      <TagInput
        value={topics}
        onValueChange={(next) => {
          setTopics(next);
          outcome(next); // @outcome
        }}
        placeholder="Add a topic"
      />
      <FieldDescription>Press Enter or type a comma to add a tag.</FieldDescription>
    </Field>
  );
}
