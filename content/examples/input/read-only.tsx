import { Input } from "@/components/okui/input";

export default function InputReadOnlyExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth aria-label="Order number" readOnly defaultValue="OK-2041" />
    </div>
  );
}
