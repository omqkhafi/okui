import { Slider } from "@/components/okui/slider";

// Disabled dims and can't be focused or moved; read-only keeps focus and its value.
export default function SliderStatesSteppedExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Slider variant="stepped" label="Disabled" aria-label="Disabled" defaultValue={50} disabled />
      <Slider
        variant="stepped"
        label="Read-only"
        aria-label="Read-only"
        defaultValue={50}
        readOnly
      />
    </div>
  );
}
