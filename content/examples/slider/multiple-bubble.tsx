import { Slider } from "@/components/okui/slider";

// Any number of thumbs works, and none passes another.
export default function SliderMultipleBubbleExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="bubble"
        aria-label="Alert thresholds"
        defaultValue={[10, 20, 70]}
        step={10}
        showValue
        thumbLabels={["Low", "Medium", "High"]}
      />
    </div>
  );
}
