import { RichTextEditor } from "@/components/okui/rich-text-editor";

const START = `## ملاحظات الإصدار

يصدر الإصدار 2.4 يوم **الخميس**. حدّد أي نص لتنسّقه، أو اكتب \`/\` في سطر فارغ لإدراج كتلة.

## ما الذي تغيّر

- تصدير ما يصل إلى _مليون_ صف
- العروض المشتركة تحتفظ بمرشحاتها
- التعليقات على [اللوحات](https://example.com/changelog)

> اجعل الملاحظة العامة أقل من 120 كلمة.`;

// No fixed toolbar: a small one floats over the selected text, and `/` at the start of a line or
// after a space opens the menu of blocks. Both can be left on beside the fixed toolbar too.
export default function RichTextEditorFloatingExample() {
  return (
    <RichTextEditor
      aria-label="ملاحظات الإصدار"
      className="max-w-2xl"
      format="markdown"
      defaultValue={START}
      toolbar={false}
      floatingToolbar
      minHeight={260}
    />
  );
}
