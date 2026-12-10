import { ColorPicker } from "@/components/okui/color-picker";

// formatSwitch adds a button that goes through hex, RGB, HSL and OKLCH, and the value is written in the one it shows.
export default function ColorPickerFormatExample() {
  return <ColorPicker label="Accent" defaultValue="#2f6bff" formatSwitch />;
}
