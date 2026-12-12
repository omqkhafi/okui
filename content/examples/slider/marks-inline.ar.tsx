import { Slider } from "@/components/okui/slider";

// العلامات والتسميات تحت المسار.
export default function SliderMarksInlineExample() {
  return (
    <div className="w-80 max-w-full pb-6">
      <Slider
        variant="inline"
        label="الجودة"
        aria-label="الجودة"
        defaultValue={50}
        step={25}
        marks={[
          { value: 0, label: "منخفض" },
          { value: 50, label: "متوسط" },
          { value: 100, label: "مرتفع" },
        ]}
      />
    </div>
  );
}
