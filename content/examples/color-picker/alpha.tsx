import { ColorPicker } from "@/components/okui/color-picker";

// alpha adds an opacity slider on a checkerboard, and a number field for it, so the value keeps its transparency.
export default function ColorPickerAlphaExample() {
  return <ColorPicker label="Overlay" defaultValue="#0ea5e9a6" alpha channels />;
}
