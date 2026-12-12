"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { RichTextEditor } from "@/components/okui/rich-text-editor";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RichTextEditorBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field className="w-full max-w-2xl">
      <FieldLabel>ملاحظات الإصدار</FieldLabel>
      <RichTextEditor
        defaultValue="<h2>الإصدار 2.4</h2><p>حدّد النص لتنسيقه، أو اكتب <code>## </code> لعنوان. وتعمل الكلمات الإنجليزية مثل <strong>Markdown</strong> داخل الجملة.</p>"
        placeholder="اكتب الملاحظات"
        onValueChange={(value) => outcome(value.markdown, "Markdown")} // @outcome
      />
      <FieldDescription>تعمل اختصارات Markdown أثناء الكتابة.</FieldDescription>
    </Field>
  );
}
