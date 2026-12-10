import { ColorPicker } from "@/components/okui/color-picker";

// contrast is the background the color will sit on. The readout gives the WCAG 2 ratio and the grade it earns, and it follows the drag.
export default function ColorPickerContrastExample() {
  return <ColorPicker label="Text color" defaultValue="#2f6bff" contrast="#ffffff" />;
}
