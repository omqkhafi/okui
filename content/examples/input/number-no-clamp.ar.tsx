import { NumberInput } from "@/components/okui/number-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputNumberNoClampExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="التقييم"
        placeholder="1 – 10"
        min={1}
        max={10}
        clamp={false}
      />
    </div>
  );
}
