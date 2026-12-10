import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDigitsArabicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      numerals="arabic"
      aria-label="Amount"
      placeholder="Type 0123 and it becomes ٠١٢٣"
    />
  );
}
