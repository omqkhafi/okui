import { Toggle } from "@/components/okui/toggle";

export default function ToggleStatesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle>Off</Toggle>
      <Toggle defaultPressed>Pressed</Toggle>
      <Toggle disabled>Disabled</Toggle>
      <Toggle disabled defaultPressed>
        Disabled, pressed
      </Toggle>
    </div>
  );
}
