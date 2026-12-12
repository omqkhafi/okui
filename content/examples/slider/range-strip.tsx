import { Slider } from "@/components/okui/slider";

// The strip is a range: two handles named "Start of the range" and "End of the range", or by
// thumbLabels. A format turns each value into what is shown and spoken, here a day.
const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

export default function SliderRangeStripExample() {
  return (
    <div className="w-full max-w-xl">
      <Slider
        variant="strip"
        aria-label="Range of days"
        min={0}
        max={89}
        defaultValue={[20, 59]}
        format={(index) => day.format(new Date(Date.UTC(2026, 0, 1 + index)))}
        showValue
      />
    </div>
  );
}
