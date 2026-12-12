import { ColorPicker } from "@/components/okui/color-picker";

// variant وfocusRing خياران لكل حقل نصي، ويصلان إلى حقل النص والحقول الرقمية في المنتقي بالطريقة نفسها.
export default function ColorPickerLooksSoftExample() {
  return (
    <ColorPicker
      label="اللون"
      defaultValue="#6366f1"
      variant="soft"
      focusRing
      channels
      eyeDropper={false}
    />
  );
}
