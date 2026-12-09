import { Input } from "@/components/okui/input";

export default function InputDigitsTelExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth type="tel" aria-label="الهاتف" placeholder="اكتب ٠١٢٣ أو 0123" />
    </div>
  );
}
