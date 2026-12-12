import { Slider } from "@/components/okui/slider";

// Page Up وPage Down وShift مع سهم تتحرك بمقدار largeStep.
export default function SliderLargeStepRulerExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="ruler"
        aria-label="التكبير"
        defaultValue={100}
        min={25}
        max={400}
        largeStep={25}
        showValue
        format={{ style: "unit", unit: "percent" }}
        step={25}
      />
    </div>
  );
}
