import { Slider } from "@/components/okui/slider";

// One slider, one look: the same value, keys and form as the default.
export default function SliderOverviewBubbleExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider variant="bubble" aria-label="Volume" defaultValue={50} showValue />
    </div>
  );
}
