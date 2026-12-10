import { Slider } from "@/components/okui/slider";

// Page Up, Page Down and Shift with an arrow move by largeStep.
export default function SliderLargeStepInlineExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="Zoom"
        aria-label="Zoom"
        defaultValue={100}
        min={25}
        max={400}
        largeStep={25}
        showValue
        format={{ style: "unit", unit: "percent" }}
      />
    </div>
  );
}
