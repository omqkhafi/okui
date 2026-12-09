import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneOpenBothExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput
        fullWidth
        aria-label="الهاتف"
        openable={["tel", "whatsapp"]}
        defaultValue="501234567"
      />
    </div>
  );
}
