import { Input } from "@/components/okui/input";

export default function InputUrlNormalizeExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth type="url" aria-label="الموقع الإلكتروني" placeholder="example.com" />
    </div>
  );
}
