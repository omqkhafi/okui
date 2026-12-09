import { Input } from "@/components/okui/input";

export default function InputTextSymbolsSetExample() {
  return (
    <Input
      characters="alphanumeric"
      symbols="-_."
      aria-label="اسم المستخدم"
      placeholder="حروف وأرقام و - _ ."
    />
  );
}
