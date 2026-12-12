import { ColorPicker } from "@/components/okui/color-picker";

// disabled can be neither focused nor changed, and submits nothing. readOnly keeps the parts
// focusable and the value submitted, while drags, keys and typing leave the color alone.
export default function ColorPickerStatesExample() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <ColorPicker label="Disabled" defaultValue="#0ea5e9" disabled size="sm" eyeDropper={false} />
      <ColorPicker label="Read-only" defaultValue="#22c55e" readOnly size="sm" eyeDropper={false} />
    </div>
  );
}
