import { Separator } from "@/components/okui/separator";

export default function SeparatorLabelAlignExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Separator label="البداية" labelAlign="start" />
      <Separator label="الوسط" labelAlign="center" />
      <Separator label="النهاية" labelAlign="end" />
    </div>
  );
}
