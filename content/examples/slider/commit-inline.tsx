import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// onValueCommit runs once when the interaction ends; the ruler's after its momentum settles.
export default function SliderCommitInlineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="Brightness"
        aria-label="Brightness"
        defaultValue={50}
        showValue
        onValueCommit={(value) => outcome(value, "Saved")} // @outcome
      />
    </div>
  );
}
