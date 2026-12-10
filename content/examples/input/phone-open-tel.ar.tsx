import { PhoneInput } from "@/components/okui/phone-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPhoneOpenTelExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الهاتف"
        openable
        defaultValue="501234567"
      />
    </div>
  );
}
