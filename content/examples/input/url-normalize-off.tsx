import { Input } from "@/components/okui/input";

export default function InputUrlNormalizeOffExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="url"
        aria-label="Website"
        normalize={false}
        placeholder="example.com"
      />
    </div>
  );
}
