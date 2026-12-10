import { ColorPicker } from "@/components/okui/color-picker";

// variant وfocusRing خياران لكل حقل نصي، ويصلان إلى حقل النص والحقول الرقمية في المنتقي بالطريقة نفسها.
export default function ColorPickerLooksBareExample() {
  return (
    <ColorPicker
      label="اللون"
      defaultValue="#6366f1"
      variant="bare"
      focusRing
      channels
      eyeDropper={false}
    />
  );
}
