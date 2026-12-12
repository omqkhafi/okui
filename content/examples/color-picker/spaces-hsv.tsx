import { ColorPicker } from "@/components/okui/color-picker";

// HSV is the default: saturation across, brightness up, and the value is written as hex.
export default function ColorPickerSpacesHsvExample() {
  return <ColorPicker space="hsv" label="Brand color" defaultValue="#0ea5e9" channels />;
}
