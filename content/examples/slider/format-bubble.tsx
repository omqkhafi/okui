import { Slider } from "@/components/okui/slider";

// One format reaches the value, the bubble and what a screen reader hears.
export default function SliderFormatBubbleExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="bubble"
        aria-label="Budget"
        defaultValue={40}
        showValue
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
    </div>
  );
}
