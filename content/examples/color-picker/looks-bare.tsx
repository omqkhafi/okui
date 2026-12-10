import { ColorPicker } from "@/components/okui/color-picker";

// variant and focusRing are the two options every text field has, and they reach the text field and
// the number fields of a picker the same way.
export default function ColorPickerLooksBareExample() {
  return (
    <ColorPicker
      label="Color"
      defaultValue="#6366f1"
      variant="bare"
      focusRing
      channels
      eyeDropper={false}
    />
  );
}
