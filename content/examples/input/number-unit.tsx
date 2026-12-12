import { NumberInput } from "@/components/okui/number-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputNumberUnitExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Weight"
        unit="kg"
        decimals={1}
        defaultValue={72.5}
      />
    </div>
  );
}
