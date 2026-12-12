import { Meter } from "@/components/okui/meter";

export default function MeterSizesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Meter key={size} size={size} value={60} label={size} showValue />
      ))}
    </div>
  );
}
