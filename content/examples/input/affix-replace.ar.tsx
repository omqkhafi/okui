import { Input } from "@/components/okui/input";

export default function InputAffixReplaceExample() {
  return (
    <Input
      type="search"
      clearable
      affixConflict="replace"
      prefix="في:"
      suffix="التوثيق"
      shortcut="mod+u"
      aria-label="بحث"
      placeholder="بحث"
    />
  );
}
