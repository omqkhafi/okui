import { ColorPicker } from "@/components/okui/color-picker";

const LABELS = { sm: "صغير", default: "افتراضي", lg: "كبير" } as const;

// size يحدد عرض المنتقي وارتفاع مساحته.
export default function ColorPickerSizesExample() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <ColorPicker
          key={size}
          size={size}
          label={LABELS[size]}
          defaultValue="#a855f7"
          eyeDropper={false}
        />
      ))}
    </div>
  );
}
