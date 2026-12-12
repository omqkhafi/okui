import { NumberInput } from "@/components/okui/number-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputNumberNoNegativeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="العمر"
        placeholder="0"
        allowNegative={false}
      />
    </div>
  );
}
