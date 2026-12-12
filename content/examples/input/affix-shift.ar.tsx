import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAffixShiftExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      type="search"
      clearable
      prefix="في:"
      suffix="التوثيق"
      aria-label="بحث"
      placeholder="بحث"
    />
  );
}
