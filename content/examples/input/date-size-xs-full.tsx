import { DateInput } from "@/components/okui/date-input";

export default function InputDateSizeXsFullExample() {
  return (
    <div className="w-full">
      <DateInput fullWidth size="xs" aria-label="Date" defaultValue="2026-11-02" />
    </div>
  );
}
