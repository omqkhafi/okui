import { NumberInput } from "@/components/okui/number-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputNumberStepperExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Quantity"
        stepper
        defaultValue={1}
        min={0}
        max={10}
      />
    </div>
  );
}
