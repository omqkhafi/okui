import { TimeInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTimeSecondsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <TimeInput
      onValueChange={outcome} // @outcome
      aria-label="الوقت"
      granularity="second"
      defaultValue="09:30:15"
    />
  );
}
