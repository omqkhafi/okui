import { Meter } from "@/components/okui/meter";

// The label names the meter and the value is written at the end of its line. A screen reader hears
// the same value from the meter itself.
export default function MeterOverviewExample() {
  return (
    <div className="w-80 max-w-full">
      <Meter value={68} label="المساحة المستخدمة" showValue />
    </div>
  );
}
