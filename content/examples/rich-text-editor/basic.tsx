"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { RichTextEditor } from "@/components/okui/rich-text-editor";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RichTextEditorBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field className="w-full max-w-2xl">
      <FieldLabel>Release notes</FieldLabel>
      <RichTextEditor
        defaultValue="<h2>Version 2.4</h2><p>Select text to format it, or type <code>## </code> for a heading.</p>"
        placeholder="Write the notes"
        onValueChange={(value) => outcome(value.markdown, "Markdown")} // @outcome
      />
      <FieldDescription>Markdown shortcuts work as you type.</FieldDescription>
    </Field>
  );
}
