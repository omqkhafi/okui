import { GULF_COUNTRIES } from "@/lib/okui/countries";
import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhonePreferredExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        fullWidth
        aria-label="الهاتف"
        preferredCountries={GULF_COUNTRIES}
        placeholder="50 000 0000"
      />
    </div>
  );
}
