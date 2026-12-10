import { Slider } from "@/components/okui/slider";

// An upright track: the bottom is the minimum and ArrowUp increases the value.
export default function SliderVerticalBubbleExample() {
  return (
    <div className="flex items-start gap-8">
      <Slider variant="bubble" orientation="vertical" defaultValue={25} aria-label="Low" />
      <Slider variant="bubble" orientation="vertical" defaultValue={50} aria-label="Medium" />
      <Slider variant="bubble" orientation="vertical" defaultValue={75} aria-label="High" />
    </div>
  );
}
