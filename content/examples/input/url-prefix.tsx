import { Input } from "@/components/okui/input";

export default function InputUrlPrefixExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="url"
        aria-label="Website"
        prefix="https://"
        placeholder="example.com"
      />
    </div>
  );
}
