import { ColorPicker } from "@/components/okui/color-picker";

// HSL writes the value as hsl(), with saturation across and lightness up.
export default function ColorPickerSpacesHslExample() {
  return <ColorPicker space="hsl" label="Background" defaultValue="hsl(220 60% 50%)" channels />;
}
