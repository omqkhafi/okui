import { Meter } from "@/components/okui/meter";

// A value outside the range fills the track to its end and reads as the end, while the number keeps
// what you passed.
export default function MeterOutOfRangeExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      <Meter value={140} label="فوق الحد الأقصى" showValue format={{ style: "decimal" }} />
      <Meter value={-20} label="تحت الحد الأدنى" showValue format={{ style: "decimal" }} />
    </div>
  );
}
