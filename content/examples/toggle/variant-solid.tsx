import { Toggle } from "@/components/okui/toggle";

export default function ToggleVariantSolidExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="solid">Off</Toggle>
      <Toggle variant="solid" defaultPressed>
        Pressed
      </Toggle>
    </div>
  );
}
