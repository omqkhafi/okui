import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditMultilineExample() {
  return (
    <div className="w-96 max-w-full">
      <InlineEdit
        multiline
        fullWidth
        label="الوصف"
        placeholder="أضف وصفًا"
        defaultValue="ملاحظات ميدانية تعمل دون اتصال لفريق المسح. تتزامن المسودات فور عودة الاتصال."
      />
    </div>
  );
}
