import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneCountriesExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        fullWidth
        aria-label="الهاتف"
        countries={["SA", "AE", "KW", "QA", "BH", "OM"]}
        placeholder="50 000 0000"
      />
    </div>
  );
}
