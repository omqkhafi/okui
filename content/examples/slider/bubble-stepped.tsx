import { Slider } from "@/components/okui/slider";

// The bubble shows the formatted value; the bubble look pops its own out on a grab and leans with the drag.
export default function SliderBubbleSteppedExample() {
  return (
    <div className="w-80 max-w-full pt-10">
      <Slider
        variant="stepped"
        aria-label="Brightness"
        bubble="always"
        defaultValue={60}
        format={{ style: "unit", unit: "percent" }}
      />
    </div>
  );
}
