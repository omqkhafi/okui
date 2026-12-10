import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAffixReplaceExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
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
