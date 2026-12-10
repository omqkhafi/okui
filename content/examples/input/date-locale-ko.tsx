import { DateInput } from "@/components/okui/date-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDateLocaleKoExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DateInput
      onValueChange={outcome} // @outcome
      aria-label="Year, month, day, in Korean"
      locale="ko-KR"
      defaultValue="2026-11-02"
    />
  );
}
