import { ColorPicker } from "@/components/okui/color-picker";

// Presets are one tab stop and the arrow keys move between them. The one that matches the value is marked, however either is written.
export default function ColorPickerSwatchesExample() {
  return (
    <ColorPicker
      label="Label color"
      defaultValue="#22c55e"
      swatches={[
        "#ef4444",
        "#f97316",
        "#eab308",
        "#22c55e",
        "#0ea5e9",
        "#6366f1",
        "#a855f7",
        "#ec4899",
      ]}
    />
  );
}
