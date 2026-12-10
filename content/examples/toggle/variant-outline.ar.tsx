import { Toggle } from "@/components/okui/toggle";

export default function ToggleVariantOutlineExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline">متوقف</Toggle>
      <Toggle variant="outline" defaultPressed>
        مضغوط
      </Toggle>
    </div>
  );
}
