import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneDefaultCountryExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput fullWidth aria-label="الهاتف" defaultCountry="EG" placeholder="100 000 0000" />
    </div>
  );
}
