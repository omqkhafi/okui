import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneFormatOwnExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        fullWidth
        aria-label="الهاتف"
        defaultCountry="US"
        format="(###) ###-####"
        placeholder="(555) 000-0000"
      />
    </div>
  );
}
