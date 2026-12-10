import { Slider } from "@/components/okui/slider";

// النطاق يرسم التعبئة بين المقبضين.
export default function SliderRangeInlineExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="السعر"
        aria-label="السعر"
        defaultValue={[25, 75]}
        step={5}
        showValue
      />
    </div>
  );
}
