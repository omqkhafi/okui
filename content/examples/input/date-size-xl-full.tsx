import { DateInput } from "@/components/okui/date-input";

export default function InputDateSizeXlFullExample() {
  return (
    <div className="w-full">
      <DateInput fullWidth size="xl" aria-label="Date" defaultValue="2026-11-02" />
    </div>
  );
}
