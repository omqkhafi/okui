import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { RichTextEditor } from "@/components/okui/rich-text-editor";

export default function RichTextEditorStatesExample() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <RichTextEditor
        readOnly
        aria-label="Read only"
        defaultValue="<h3>Read only</h3><p>The toolbar is gone and the text cannot change, but it can be selected and read.</p>"
      />
      <RichTextEditor
        disabled
        aria-label="Disabled"
        minHeight={72}
        defaultValue="<p>Disabled.</p>"
      />
      <Field invalid>
        <FieldLabel>Summary</FieldLabel>
        <RichTextEditor minHeight={72} aria-invalid />
        <FieldDescription>Two or three sentences.</FieldDescription>
        <FieldError match>Write a summary.</FieldError>
      </Field>
    </div>
  );
}
