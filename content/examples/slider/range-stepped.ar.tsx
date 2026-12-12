import { Slider } from "@/components/okui/slider";

// النطاق يرسم التعبئة بين المقبضين.
export default function SliderRangeSteppedExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider variant="stepped" aria-label="السعر" defaultValue={[25, 75]} step={5} showValue />
    </div>
  );
}
