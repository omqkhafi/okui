import { Toggle } from "@/components/okui/toggle";

export default function ToggleVariantsExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle>Default</Toggle>
      <Toggle variant="outline">Outline</Toggle>
      <Toggle defaultPressed>Default, pressed</Toggle>
      <Toggle variant="outline" defaultPressed>
        Outline, pressed
      </Toggle>
    </div>
  );
}
