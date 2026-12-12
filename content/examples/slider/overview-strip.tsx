import { Slider } from "@/components/okui/slider";

// The strip look: a tall strip with the range hatched between two handles, as on a chart's brush.
// Drag a handle to resize, the selection to move it, or outside it to pick a new range.
export default function SliderOverviewStripExample() {
  return (
    <div className="w-full max-w-xl">
      <Slider variant="strip" aria-label="Range of days" defaultValue={[25, 75]} />
    </div>
  );
}
