import { Input } from "@/components/okui/input";

export default function InputTypeUrlExample() {
  return (
    <div className="w-full max-w-xs">
      <Input type="url" aria-label="الموقع الإلكتروني" placeholder="https://example.com" />
    </div>
  );
}
