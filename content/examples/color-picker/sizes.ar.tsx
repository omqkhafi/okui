import { ColorPicker } from "@/components/okui/color-picker";

const LABELS = {
  xs: "صغير جدًا",
  sm: "صغير",
  default: "افتراضي",
  lg: "كبير",
  xl: "كبير جدًا",
  "2xl": "ضخم",
} as const;

// size حجم تحكم: دائرة اللون التي تفتح المنتقي بارتفاع حقل إدخال من الحجم نفسه، واللوحة التي تفتحها بأحد ثلاثة عروض.
export default function ColorPickerSizesExample() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <ColorPicker
          key={size}
          popover
          size={size}
          label={LABELS[size]}
          defaultValue="#a855f7"
          eyeDropper={false}
        />
      ))}
    </div>
  );
}
