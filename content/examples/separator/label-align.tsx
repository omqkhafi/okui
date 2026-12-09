import { Separator } from "@/components/okui/separator";

export default function SeparatorLabelAlignExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Separator label="Start" labelAlign="start" />
      <Separator label="Center" labelAlign="center" />
      <Separator label="End" labelAlign="end" />
    </div>
  );
}
