import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTextClearableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      clearable
      aria-label="Name"
      placeholder="Your name"
    />
  );
}
