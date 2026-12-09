import { Input } from "@/components/okui/input";

export default function InputUrlProtocolHttpExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="url"
        aria-label="الموقع الإلكتروني"
        protocol="http"
        placeholder="example.com"
      />
    </div>
  );
}
