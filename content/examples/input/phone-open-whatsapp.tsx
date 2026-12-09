import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneOpenWhatsappExample() {
  return (
    <div className="w-full max-w-xs">
      <PhoneInput fullWidth aria-label="Phone" openable="whatsapp" defaultValue="501234567" />
    </div>
  );
}
