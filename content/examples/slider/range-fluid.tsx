import { Slider } from "@/components/okui/slider";

// A range draws the fill between the two thumbs.
export default function SliderRangeFluidExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="fluid"
        label="Price"
        aria-label="Price"
        defaultValue={[25, 75]}
        step={5}
        showValue
      />
    </div>
  );
}
