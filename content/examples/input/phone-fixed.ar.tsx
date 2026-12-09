import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneFixedExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput fullWidth aria-label="الهاتف" countries={["SA"]} placeholder="50 000 0000" />
    </div>
  );
}
