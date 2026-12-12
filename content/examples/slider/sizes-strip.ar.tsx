import { Slider } from "@/components/okui/slider";

// الصغير 40 بكسل، والافتراضي 72، والكبير 96. لارتفاع آخر اضبط --ok-slider-track على الجذر.
export default function SliderSizesStripExample() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Slider
          key={size}
          variant="strip"
          size={size}
          aria-label={`النطاق، ${size}`}
          defaultValue={[30, 70]}
        />
      ))}
      <Slider
        variant="strip"
        aria-label="النطاق، 56 بكسل"
        defaultValue={[30, 70]}
        className="[--ok-slider-track:3.5rem]"
      />
    </div>
  );
}
