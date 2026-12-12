import { Slider } from "@/components/okui/slider";

// Ticks and labels sit under the track.
export default function SliderMarksInlineExample() {
  return (
    <div className="w-80 max-w-full pb-6">
      <Slider
        variant="inline"
        label="Quality"
        aria-label="Quality"
        defaultValue={50}
        step={25}
        marks={[
          { value: 0, label: "Low" },
          { value: 50, label: "Medium" },
          { value: 100, label: "High" },
        ]}
      />
    </div>
  );
}
