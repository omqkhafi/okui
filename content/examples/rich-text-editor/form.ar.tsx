"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldError, FieldLabel } from "@/components/okui/field";
import { RichTextEditor } from "@/components/okui/rich-text-editor";

// `name` submits the document in a form, in the `format` (HTML by default); `required` blocks an
// empty one, and a Field shows the error.
export default function RichTextEditorFormExample() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex w-full max-w-2xl flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("body")));
      }}
    >
      <Field>
        <FieldLabel>الرسالة</FieldLabel>
        <RichTextEditor name="body" required minHeight={96} />
        <FieldError />
      </Field>
      <Button type="submit" className="self-start">
        إرسال
      </Button>
      {sent ? (
        <pre
          dir="ltr"
          className="overflow-auto rounded-(--ok-radius-control) bg-foreground/8 p-3 text-start text-xs"
        >
          {sent}
        </pre>
      ) : null}
    </form>
  );
}
