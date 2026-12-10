import { ColorPicker } from "@/components/okui/color-picker";

// حقل رقمي لكل قناة من الفضاء بالوحدات التي يقرأها الناس: من 0 إلى 255 للأحمر. يضبطه Enter أو مغادرة الحقل.
export default function ColorPickerChannelsExample() {
  return (
    <ColorPicker space="srgb" label="اللون" defaultValue="#f97316" channels eyeDropper={false} />
  );
}
