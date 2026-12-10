import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAffixShiftExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      type="search"
      clearable
      prefix="in:"
      suffix="docs"
      aria-label="Search"
      placeholder="Search"
    />
  );
}
