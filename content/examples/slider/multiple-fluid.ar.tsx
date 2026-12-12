import { Slider } from "@/components/okui/slider";

// يعمل أي عدد من المقابض، ولا يتجاوز أحدها الآخر.
export default function SliderMultipleFluidExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="fluid"
        label="حدود التنبيه"
        aria-label="حدود التنبيه"
        defaultValue={[10, 20, 70]}
        step={10}
        showValue
        thumbLabels={["منخفض", "متوسط", "مرتفع"]}
      />
    </div>
  );
}
