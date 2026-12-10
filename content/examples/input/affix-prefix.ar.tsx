import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAffixPrefixExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      type="tel"
      prefix="+966"
      aria-label="الهاتف"
      placeholder="5X XXX XXXX"
    />
  );
}
