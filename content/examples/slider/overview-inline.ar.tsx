import { Slider } from "@/components/okui/slider";

// شريط واحد بشكل واحد: القيمة والمفاتيح والنموذج نفسها كما في الافتراضي.
export default function SliderOverviewInlineExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="مستوى الصوت"
        aria-label="مستوى الصوت"
        defaultValue={50}
        showValue
      />
    </div>
  );
}
