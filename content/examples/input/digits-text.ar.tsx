import { Input } from "@/components/okui/input";

export default function InputDigitsTextExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth numerals="latin" aria-label="المبلغ" placeholder="اكتب ٠١٢٣ أو 0123" />
    </div>
  );
}
