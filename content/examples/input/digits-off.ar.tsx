import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputDigitsOffExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="tel"
        numerals={false}
        aria-label="الهاتف"
        placeholder="اكتب ٠١٢٣ أو 0123"
      />
    </div>
  );
}
