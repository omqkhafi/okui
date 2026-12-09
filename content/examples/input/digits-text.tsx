import { Input } from "@/components/okui/input";

export default function InputDigitsTextExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth numerals="latin" aria-label="Amount" placeholder="Type ٠١٢٣ or 0123" />
    </div>
  );
}
