import { ColorPicker } from "@/components/okui/color-picker";

// The button joined to the field goes through hex, RGB, HSL and OKLCH, and the value is written in the one it shows.
export default function ColorPickerFormatExample() {
  return <ColorPicker label="Accent" defaultValue="#2f6bff" />;
}
