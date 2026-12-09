import { Input } from "@/components/okui/input";

export default function InputTextSymbolsExample() {
  return (
    <Input
      characters="alphanumeric"
      symbols
      aria-label="Password hint"
      placeholder="Letters, digits and symbols"
    />
  );
}
