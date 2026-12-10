import { Slider } from "@/components/okui/slider";

// sm, default and lg: the look scales its own track, thumb and text.
export default function SliderSizesSteppedExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Slider
          key={size}
          variant="stepped"
          size={size}
          label={size}
          aria-label={size}
          defaultValue={40}
        />
      ))}
    </div>
  );
}
