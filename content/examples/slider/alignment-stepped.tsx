import { Slider } from "@/components/okui/slider";

// thumbAlignment="center": at the minimum half of the thumb hangs past the track.
export default function SliderAlignmentSteppedExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider variant="stepped" aria-label="Level" defaultValue={0} thumbAlignment="center" />
    </div>
  );
}
