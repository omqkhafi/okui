import { Input } from "@/components/okui/input";

export default function InputAffixShiftExample() {
  return (
    <Input
      type="search"
      clearable
      prefix="in:"
      suffix="docs"
      aria-label="Search"
      placeholder="Search"
    />
  );
}
