import { DateInput } from "@/components/okui/date-input";

export default function InputDateSizeDefaultFullExample() {
  return (
    <div className="w-full">
      <DateInput fullWidth size="default" aria-label="Date" defaultValue="2026-11-02" />
    </div>
  );
}
