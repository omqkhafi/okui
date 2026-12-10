import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// يبلّغ onStep عن كل خطوة من سحب أو مفتاح، مرة كل 35 مللي ثانية على الأكثر.
export default function SliderOnStepInlineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="المستوى"
        aria-label="المستوى"
        defaultValue={50}
        step={5}
        onStep={({ value, ratio }) => outcome(value, `خطوة عند ${Math.round(ratio * 100)}%`)} // @outcome
      />
    </div>
  );
}
