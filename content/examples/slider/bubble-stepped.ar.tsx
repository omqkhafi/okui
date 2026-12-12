import { Slider } from "@/components/okui/slider";

// تعرض الفقاعة القيمة المنسّقة؛ وشكل bubble ينبثق بفقاعته عند الإمساك ويميل مع السحب.
export default function SliderBubbleSteppedExample() {
  return (
    <div className="w-80 max-w-full pt-10">
      <Slider
        variant="stepped"
        aria-label="السطوع"
        bubble="always"
        defaultValue={60}
        format={{ style: "unit", unit: "percent" }}
      />
    </div>
  );
}
