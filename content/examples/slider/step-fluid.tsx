import { Slider } from "@/components/okui/slider";

// min, max and step reach every look.
export default function SliderStepFluidExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="fluid"
        label="Rating"
        aria-label="Rating"
        defaultValue={3}
        min={1}
        max={5}
        showValue
      />
    </div>
  );
}
