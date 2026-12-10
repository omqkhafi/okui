import { ColorPicker } from "@/components/okui/color-picker";

// يوزّع OKLCH ألوانه بالتساوي للعين. وترسم المساحة الألوان التي يمكن للشاشة عرضها فقط.
export default function ColorPickerSpacesOklchExample() {
  return (
    <ColorPicker space="oklch" label="اللون الرئيسي" defaultValue="oklch(0.62 0.19 259)" channels />
  );
}
