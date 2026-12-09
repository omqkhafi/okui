import { Input } from "@/components/okui/input";

export default function InputDateFieldExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth type="date" aria-label="التاريخ" />
    </div>
  );
}
