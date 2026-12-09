import { Input } from "@/components/okui/input";

export default function InputUrlProtocolsExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="url"
        aria-label="Website"
        protocols={["https"]}
        placeholder="example.com"
      />
    </div>
  );
}
