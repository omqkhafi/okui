import { Toggle } from "@/components/okui/toggle";

export default function ToggleVariantSoftExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="soft">متوقف</Toggle>
      <Toggle variant="soft" defaultPressed>
        مضغوط
      </Toggle>
    </div>
  );
}
