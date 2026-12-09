import { DateInput } from "@/components/okui/date-input";

export default function InputDateSizeSmFullExample() {
  return (
    <div className="w-full">
      <DateInput fullWidth size="sm" aria-label="Date" defaultValue="2026-11-02" />
    </div>
  );
}
