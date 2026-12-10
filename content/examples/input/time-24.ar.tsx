import { TimeInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTime24Example() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-3">
      <TimeInput
        onValueChange={(value) => outcome(value, "نظام 12 ساعة")} // @outcome
        aria-label="نظام 12 ساعة"
        hourCycle={12}
        defaultValue="14:30"
      />
      <TimeInput
        onValueChange={(value) => outcome(value, "نظام 24 ساعة")} // @outcome
        aria-label="نظام 24 ساعة"
        hourCycle={24}
        defaultValue="14:30"
      />
    </div>
  );
}
