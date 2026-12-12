import { Slider } from "@/components/okui/slider";

// hatch={false} fills the selection with a plain tint of the primary color. Set --ok-slider-hatch to
// change the color of the lines, and --ok-slider-handle that of the handles.
export default function SliderStripPlainExample() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Slider variant="strip" hatch={false} aria-label="Plain tint" defaultValue={[25, 75]} />
      <Slider
        variant="strip"
        aria-label="Own color"
        defaultValue={[25, 75]}
        className="[--ok-slider-hatch:color-mix(in_oklab,var(--foreground)_40%,transparent)]"
      />
    </div>
  );
}
