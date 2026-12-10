import { Slider } from "@/components/okui/slider";

// min وmax وstep تصل إلى كل الأشكال.
export default function SliderStepInlineExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="التقييم"
        aria-label="التقييم"
        defaultValue={3}
        min={1}
        max={5}
        showValue
      />
    </div>
  );
}
