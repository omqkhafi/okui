import { Slider } from "@/components/okui/slider";

// hatch={false} يملأ المحدَّد بلون أساسي خفيف بدل التهشير. اضبط --ok-slider-hatch للون الخطوط،
// و--ok-slider-handle للون المقبضين.
export default function SliderStripPlainExample() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Slider variant="strip" hatch={false} aria-label="لون خفيف" defaultValue={[25, 75]} />
      <Slider
        variant="strip"
        aria-label="لون خاص"
        defaultValue={[25, 75]}
        className="[--ok-slider-hatch:color-mix(in_oklab,var(--foreground)_40%,transparent)]"
      />
    </div>
  );
}
