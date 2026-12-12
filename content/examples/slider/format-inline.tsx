import { Slider } from "@/components/okui/slider";

// One format reaches the value, the bubble and what a screen reader hears.
export default function SliderFormatInlineExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="Budget"
        aria-label="Budget"
        defaultValue={40}
        showValue
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
    </div>
  );
}
