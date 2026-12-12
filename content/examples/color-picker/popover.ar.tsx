import { ColorPicker } from "@/components/okui/color-picker";

// المنتقي المنبثق لون صغير بجانبه الاسم والقيمة. ينفتح إلى المنتقي، واللون في الدائرة هو الذي يُحرَّر.
export default function ColorPickerPopoverExample() {
  return (
    <ColorPicker
      popover
      label="اللون الرئيسي"
      defaultValue="#2f6bff"
      alpha
      saveable
      contrast="#ffffff"
    />
  );
}
