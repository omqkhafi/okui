"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldError, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

export default function TagInputFormExample() {
  const [sent, setSent] = useState<string[] | null>(null);
  return (
    <form
      className="flex w-80 max-w-full flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(new FormData(event.currentTarget).getAll("topics") as string[]);
      }}
    >
      <Field>
        <FieldLabel>المواضيع</FieldLabel>
        <TagInput name="topics" required fullWidth placeholder="أضف موضوعًا" />
        <FieldError />
      </Field>
      <Button type="submit">إرسال</Button>
      {sent ? (
        <p className="text-sm text-muted-foreground">المُرسَل: {JSON.stringify(sent)}</p>
      ) : null}
    </form>
  );
}
