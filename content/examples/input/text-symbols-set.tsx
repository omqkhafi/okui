import { Input } from "@/components/okui/input";

export default function InputTextSymbolsSetExample() {
  return (
    <Input
      characters="alphanumeric"
      symbols="-_."
      aria-label="Username"
      placeholder="Letters, digits and - _ ."
    />
  );
}
