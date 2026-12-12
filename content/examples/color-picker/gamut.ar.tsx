import { ColorPicker } from "@/components/okui/color-picker";

// تبقى الألوان داخل sRGB افتراضيًا. يسمح gamut="p3" بالمدى الأوسع لمعظم الهواتف والحواسيب، ويسمح false بأي لون.
export default function ColorPickerGamutExample() {
  return <ColorPicker space="oklch" gamut="p3" label="نابض" defaultValue="oklch(0.7 0.25 150)" />;
}
