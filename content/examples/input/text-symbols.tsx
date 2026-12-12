import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTextSymbolsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      characters="alphanumeric"
      symbols
      aria-label="Password hint"
      placeholder="Letters, digits and symbols"
    />
  );
}
