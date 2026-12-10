import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTextSymbolsSetExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      characters="alphanumeric"
      symbols="-_."
      aria-label="Username"
      placeholder="Letters, digits and - _ ."
    />
  );
}
