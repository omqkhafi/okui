import { Slider } from "@/components/okui/slider";

// شريط واحد بشكل واحد: القيمة والمفاتيح والنموذج نفسها كما في الافتراضي.
export default function SliderOverviewWaveExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider variant="wave" aria-label="مستوى الصوت" defaultValue={50} showValue />
    </div>
  );
}
