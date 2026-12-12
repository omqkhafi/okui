import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditStatesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <InlineEdit readOnly label="للقراءة فقط" defaultValue="تطبيق أطلس" />
      <InlineEdit disabled label="معطّل" defaultValue="تطبيق أطلس" />
      <InlineEdit label="فارغ" placeholder="أضف اسمًا" defaultValue="" />
    </div>
  );
}
