import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateLocaleFrExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      aria-label="Day, month, year, in French"
      locale="fr-FR"
      defaultValue="2026-11-02"
    />
  );
}
