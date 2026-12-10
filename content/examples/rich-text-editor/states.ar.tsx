import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { RichTextEditor } from "@/components/okui/rich-text-editor";

export default function RichTextEditorStatesExample() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <RichTextEditor
        readOnly
        aria-label="للقراءة فقط"
        defaultValue="<h3>للقراءة فقط</h3><p>اختفى شريط الأدوات ولا يتغير النص، لكن يمكن تحديده وقراءته.</p>"
      />
      <RichTextEditor disabled aria-label="معطّل" minHeight={72} defaultValue="<p>معطّل.</p>" />
      <Field invalid>
        <FieldLabel>الملخص</FieldLabel>
        <RichTextEditor minHeight={72} aria-invalid />
        <FieldDescription>جملتان أو ثلاث.</FieldDescription>
        <FieldError match>اكتب ملخصًا.</FieldError>
      </Field>
    </div>
  );
}
