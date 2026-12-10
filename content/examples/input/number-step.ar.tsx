import { NumberInput } from "@/components/okui/number-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputNumberStepExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="المقدار"
        stepper
        step={0.5}
        defaultValue={1}
        min={0}
      />
    </div>
  );
}
