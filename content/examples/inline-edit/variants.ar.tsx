import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <InlineEdit variant="outline" label="حدود" defaultValue="تطبيق أطلس" />
      <InlineEdit variant="soft" label="ناعم" defaultValue="تطبيق أطلس" />
      <InlineEdit variant="bare" label="بلا إطار" defaultValue="تطبيق أطلس" />
    </div>
  );
}
