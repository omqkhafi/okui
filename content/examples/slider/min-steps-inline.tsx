import { Slider } from "@/components/okui/slider";

const time = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

// A thumb stops at its neighbour: here 16 steps of 15 minutes apart.
export default function SliderMinStepsInlineExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="Opening hours"
        aria-label="Opening hours"
        defaultValue={[540, 1020]}
        min={0}
        max={1440}
        step={15}
        minStepsBetweenThumbs={16}
        showValue
        format={time}
        thumbLabels={["Opens", "Closes"]}
      />
    </div>
  );
}
