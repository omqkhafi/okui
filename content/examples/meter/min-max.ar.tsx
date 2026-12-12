import { Meter } from "@/components/okui/meter";

// min and max set the range, 0 and 100 by default. The number is the score itself, and the fill is
// where it sits between 300 and 850.
export default function MeterMinMaxExample() {
  return (
    <div className="w-80 max-w-full">
      <Meter
        value={720}
        min={300}
        max={850}
        format={{ style: "decimal" }}
        label="التصنيف الائتماني"
        showValue
      />
    </div>
  );
}
