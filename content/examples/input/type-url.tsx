import { Input } from "@/components/okui/input";

export default function InputTypeUrlExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth type="url" aria-label="Website" placeholder="https://example.com" />
    </div>
  );
}
