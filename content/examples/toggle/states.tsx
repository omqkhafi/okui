import { Toggle } from "@/components/okui/toggle";

export default function ToggleStatesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline">Off</Toggle>
      <Toggle variant="outline" defaultPressed>
        Pressed
      </Toggle>
      <Toggle variant="outline" disabled>
        Disabled
      </Toggle>
      <Toggle variant="outline" disabled defaultPressed>
        Disabled, pressed
      </Toggle>
    </div>
  );
}
