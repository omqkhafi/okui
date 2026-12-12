import { ColorPicker } from "@/components/okui/color-picker";

// Drag across the area or along the hue slider, type any CSS color and press Enter, or choose a preset.
export default function ColorPickerOverviewExample() {
  return (
    <ColorPicker
      label="Brand color"
      defaultValue="#0ea5e9"
      swatches={["#ef4444", "#f97316", "#eab308", "#22c55e", "#0ea5e9", "#6366f1", "#a855f7"]}
    />
  );
}
