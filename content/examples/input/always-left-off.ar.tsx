import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAlwaysLeftOffExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      type="tel"
      alwaysLeft={false}
      aria-label="الهاتف"
      placeholder="الهاتف"
    />
  );
}
