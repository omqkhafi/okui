import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDigitsTextExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        numerals="latin"
        aria-label="Amount"
        placeholder="Type ٠١٢٣ or 0123"
      />
    </div>
  );
}
