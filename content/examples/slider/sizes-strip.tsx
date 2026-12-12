import { Slider } from "@/components/okui/slider";

// sm is 40 px, default 72 px and lg 96 px. For another height set --ok-slider-track on the root.
export default function SliderSizesStripExample() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Slider
          key={size}
          variant="strip"
          size={size}
          aria-label={`Range, ${size}`}
          defaultValue={[30, 70]}
        />
      ))}
      <Slider
        variant="strip"
        aria-label="Range, 56 px"
        defaultValue={[30, 70]}
        className="[--ok-slider-track:3.5rem]"
      />
    </div>
  );
}
