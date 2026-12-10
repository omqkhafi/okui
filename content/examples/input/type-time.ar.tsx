import { TimeInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTypeTimeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <TimeInput
      onValueChange={outcome} // @outcome
      aria-label="الوقت"
    />
  );
}
