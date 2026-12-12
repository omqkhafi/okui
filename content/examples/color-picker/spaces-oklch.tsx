import { ColorPicker } from "@/components/okui/color-picker";

// OKLCH spaces its colors evenly for the eye. The area paints only the colors a screen can show.
export default function ColorPickerSpacesOklchExample() {
  return <ColorPicker space="oklch" label="Accent" defaultValue="oklch(0.62 0.19 259)" channels />;
}
