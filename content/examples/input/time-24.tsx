import { TimeInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTime24Example() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-3">
      <TimeInput
        onValueChange={(value) => outcome(value, "12-hour clock")} // @outcome
        aria-label="12-hour clock"
        hourCycle={12}
        defaultValue="14:30"
      />
      <TimeInput
        onValueChange={(value) => outcome(value, "24-hour clock")} // @outcome
        aria-label="24-hour clock"
        hourCycle={24}
        defaultValue="14:30"
      />
    </div>
  );
}
