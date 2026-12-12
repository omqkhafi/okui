import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditTitleExample() {
  return (
    <div className="flex w-96 max-w-full flex-col gap-1">
      <InlineEdit
        as="h1"
        label="اسم المشروع"
        variant="bare"
        size="xl"
        fullWidth
        className="text-2xl font-semibold"
        defaultValue="تطبيق أطلس"
      />
      <p className="px-0 text-sm text-muted-foreground">
        يبقى العنوان عنوانًا، ولا يتحرك النص عند تحريره.
      </p>
    </div>
  );
}
