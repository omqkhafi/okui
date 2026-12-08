import { Toggle } from "@/components/okui/toggle";

export default function ToggleVariantsExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle>افتراضي</Toggle>
      <Toggle variant="outline">محدّد بإطار</Toggle>
      <Toggle defaultPressed>افتراضي، مضغوط</Toggle>
      <Toggle variant="outline" defaultPressed>
        بإطار، مضغوط
      </Toggle>
    </div>
  );
}
