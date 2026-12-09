import { DateInput } from "@/components/okui/date-input";

export default function InputDateSizeLgFullExample() {
  return (
    <div className="w-full">
      <DateInput fullWidth size="lg" aria-label="Date" defaultValue="2026-11-02" />
    </div>
  );
}
