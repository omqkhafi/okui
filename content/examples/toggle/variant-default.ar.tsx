import { Toggle } from "@/components/okui/toggle";

export default function ToggleVariantDefaultExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle>متوقف</Toggle>
      <Toggle defaultPressed>مضغوط</Toggle>
    </div>
  );
}
