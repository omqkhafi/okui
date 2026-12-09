import { Input } from "@/components/okui/input";

export default function InputAffixReplaceExample() {
  return (
    <Input
      type="search"
      clearable
      affixConflict="replace"
      prefix="in:"
      suffix="docs"
      shortcut="mod+u"
      aria-label="Search"
      placeholder="Search"
    />
  );
}
