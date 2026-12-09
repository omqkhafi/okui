import { Input } from "@/components/okui/input";

export default function InputDigitsOffExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="tel"
        normalizeDigits={false}
        aria-label="Phone"
        placeholder="Type ٠١٢٣ or 0123"
      />
    </div>
  );
}
