import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateSize2xlFullExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full">
      <DateInput
        onValueChange={outcome} // @outcome
        fullWidth
        size="2xl"
        aria-label="Date"
        defaultValue="2026-11-02"
      />
    </div>
  );
}
