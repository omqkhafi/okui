import { ColorPicker } from "@/components/okui/color-picker";

// size sets how wide the picker is and how tall its area.
export default function ColorPickerSizesExample() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <ColorPicker
          key={size}
          size={size}
          label={size}
          defaultValue="#a855f7"
          eyeDropper={false}
        />
      ))}
    </div>
  );
}
