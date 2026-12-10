import { ColorPicker } from "@/components/okui/color-picker";

// Colors stay inside sRGB by default. gamut="p3" allows the wider range of most phones and laptops, and false any color.
export default function ColorPickerGamutExample() {
  return <ColorPicker space="oklch" gamut="p3" label="Vivid" defaultValue="oklch(0.7 0.25 150)" />;
}
