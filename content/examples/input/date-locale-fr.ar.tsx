import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleFrExample() {
  return (
    <DateInput aria-label="يوم ثم شهر ثم سنة بالفرنسية" locale="fr-FR" defaultValue="2026-11-02" />
  );
}
