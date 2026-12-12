import { GULF_COUNTRIES } from "@/lib/okui/countries";
import { PhoneInput } from "@/components/okui/phone-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPhonePreferredExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الهاتف"
        preferredCountries={GULF_COUNTRIES}
        placeholder="50 000 0000"
      />
    </div>
  );
}
