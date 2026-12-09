import { Input } from "@/components/okui/input";

export default function InputAffixShiftExample() {
  return (
    <Input
      type="search"
      clearable
      prefix="في:"
      suffix="التوثيق"
      aria-label="بحث"
      placeholder="بحث"
    />
  );
}
