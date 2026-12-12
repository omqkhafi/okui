import { RichTextEditor } from "@/components/okui/rich-text-editor";

// `maxLength` counts characters and stops typing and pasting at it; `showCount` adds the words.
export default function RichTextEditorLimitExample() {
  return (
    <RichTextEditor
      aria-label="ملاحظة عامة"
      className="max-w-xl"
      maxLength={120}
      showCount
      minHeight={96}
      defaultValue="<p>اجعل الملاحظة العامة أقل من 120 حرفًا.</p>"
    />
  );
}
