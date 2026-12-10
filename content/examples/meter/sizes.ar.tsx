import { Meter } from "@/components/okui/meter";

const LABELS = { sm: "صغير", default: "افتراضي", lg: "كبير" } as const;

export default function MeterSizesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Meter key={size} size={size} value={60} label={LABELS[size]} showValue />
      ))}
    </div>
  );
}
