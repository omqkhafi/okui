import { Input } from "@/components/okui/input";

export default function InputUrlProtocolOffExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth type="url" aria-label="Website" protocol={false} placeholder="example.com" />
    </div>
  );
}
