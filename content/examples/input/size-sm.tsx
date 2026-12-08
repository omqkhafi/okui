import { Input } from "@/components/okui/input";

export default function InputSizeSmExample() {
  return (
    <div className="w-full max-w-xs">
      <Input size="sm" aria-label="Name" placeholder="Small" />
    </div>
  );
}
