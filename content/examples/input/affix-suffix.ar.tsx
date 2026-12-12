import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAffixSuffixExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      type="number"
      suffix="ر.س"
      aria-label="المبلغ"
      placeholder="0.00"
    />
  );
}
