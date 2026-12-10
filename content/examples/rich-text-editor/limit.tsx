import { RichTextEditor } from "@/components/okui/rich-text-editor";

// `maxLength` counts characters and stops typing and pasting at it; `showCount` adds the words.
export default function RichTextEditorLimitExample() {
  return (
    <RichTextEditor
      aria-label="Public note"
      className="max-w-xl"
      maxLength={120}
      showCount
      minHeight={96}
      defaultValue="<p>Keep the public note under 120 characters.</p>"
    />
  );
}
