import { Slider } from "@/components/okui/slider";

// شريط واحد بشكل واحد: القيمة والمفاتيح والنموذج نفسها كما في الافتراضي.
export default function SliderOverviewSteppedExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider variant="stepped" aria-label="مستوى الصوت" defaultValue={50} showValue step={5} />
    </div>
  );
}
