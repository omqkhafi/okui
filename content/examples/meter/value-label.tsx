import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@/components/okui/meter";

// getValueLabel is what a screen reader announces in place of the formatted value, when the number
// alone says too little. The visible value stays short.
export default function MeterValueLabelExample() {
  return (
    <div className="w-80 max-w-full">
      <Meter
        value={750}
        max={1000}
        label="API requests"
        getValueLabel={(value, details) =>
          `${value} of ${details.max} requests, ${details.formatted}`
        }
      >
        <div className="flex items-baseline justify-between gap-3">
          <MeterLabel>API requests</MeterLabel>
          <MeterValue>750 / 1,000</MeterValue>
        </div>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    </div>
  );
}
