import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAffixBothExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      type="number"
      prefix="$"
      suffix="USD"
      aria-label="السعر"
      placeholder="0.00"
    />
  );
}
