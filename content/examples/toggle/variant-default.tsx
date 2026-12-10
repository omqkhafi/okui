import { Toggle } from "@/components/okui/toggle";

export default function ToggleVariantDefaultExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle>Off</Toggle>
      <Toggle defaultPressed>Pressed</Toggle>
    </div>
  );
}
