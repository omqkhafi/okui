import { TimeInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTimeLimitsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <TimeInput
      onValueChange={outcome} // @outcome
      aria-label="Opening hours"
      min="09:00"
      max="17:30"
      defaultValue="18:15"
    />
  );
}
