import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTextAlphanumericExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      characters="alphanumeric"
      aria-label="Code"
      placeholder="Letters and digits"
    />
  );
}
