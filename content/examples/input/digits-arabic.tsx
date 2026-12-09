import { Input } from "@/components/okui/input";

export default function InputDigitsArabicExample() {
  return (
    <Input numerals="arabic" aria-label="Amount" placeholder="Type 0123 and it becomes ٠١٢٣" />
  );
}
