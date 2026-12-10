import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// onStep reports each step of a drag or a key, at most every 35 ms.
export default function SliderOnStepInlineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="Level"
        aria-label="Level"
        defaultValue={50}
        step={5}
        onStep={({ value, ratio }) => outcome(value, `Step at ${Math.round(ratio * 100)}%`)} // @outcome
      />
    </div>
  );
}
