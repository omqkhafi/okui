import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateLocaleArExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      aria-label="Day, month, year, in Arabic"
      locale="ar-EG"
      defaultValue="2026-11-02"
    />
  );
}
