import { PhoneInput } from "@/components/okui/phone-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPhoneFixedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الهاتف"
        countries={["SA"]}
        placeholder="50 000 0000"
      />
    </div>
  );
}
