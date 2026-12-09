import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneOpenTelExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput fullWidth aria-label="الهاتف" openable defaultValue="501234567" />
    </div>
  );
}
