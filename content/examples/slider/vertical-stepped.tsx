import { Slider } from "@/components/okui/slider";

// An upright track: the bottom is the minimum and ArrowUp increases the value.
export default function SliderVerticalSteppedExample() {
  return (
    <div className="flex items-start gap-8">
      <Slider variant="stepped" orientation="vertical" defaultValue={25} aria-label="Low" />
      <Slider variant="stepped" orientation="vertical" defaultValue={50} aria-label="Medium" />
      <Slider variant="stepped" orientation="vertical" defaultValue={75} aria-label="High" />
    </div>
  );
}
