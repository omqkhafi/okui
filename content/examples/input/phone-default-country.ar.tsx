import { PhoneInput } from "@/components/okui/phone-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPhoneDefaultCountryExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الهاتف"
        defaultCountry="EG"
        placeholder="100 000 0000"
      />
    </div>
  );
}
