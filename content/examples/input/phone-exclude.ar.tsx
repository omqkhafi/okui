import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneExcludeExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        fullWidth
        aria-label="الهاتف"
        excludeCountries={["US", "CA"]}
        placeholder="50 000 0000"
      />
    </div>
  );
}
