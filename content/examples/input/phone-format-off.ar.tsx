import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneFormatOffExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput fullWidth aria-label="الهاتف" format={false} placeholder="500000000" />
    </div>
  );
}
