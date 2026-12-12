import { RichTextEditor } from "@/components/okui/rich-text-editor";

const LONG = Array.from({ length: 12 }, (_, i) => `<p>الفقرة ${i + 1} من مستند طويل.</p>`).join("");

// `minHeight` and `maxHeight` bound the writing area, which scrolls past the maximum. `fill` makes
// the editor take the height of its container and scroll inside it.
export default function RichTextEditorHeightExample() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <RichTextEditor
        aria-label="محدود الارتفاع"
        minHeight={80}
        maxHeight={160}
        defaultValue={LONG}
      />
      <div className="h-56">
        <RichTextEditor aria-label="يملأ الحاوية" fill defaultValue={LONG} />
      </div>
    </div>
  );
}
