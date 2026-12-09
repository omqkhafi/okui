import { Input } from "@/components/okui/input";

export default function InputUrlOpenExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="url"
        aria-label="الموقع الإلكتروني"
        openable
        defaultValue="example.com"
        placeholder="example.com"
      />
    </div>
  );
}
