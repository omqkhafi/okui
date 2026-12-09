import { Input } from "@/components/okui/input";

export default function InputUrlProtocolsExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="url"
        aria-label="الموقع الإلكتروني"
        protocols={["https"]}
        placeholder="example.com"
      />
    </div>
  );
}
