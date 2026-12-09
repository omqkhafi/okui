import { Input } from "@/components/okui/input";

export default function InputUrlIconOffExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="url"
        aria-label="الموقع الإلكتروني"
        icon={false}
        placeholder="example.com"
      />
    </div>
  );
}
