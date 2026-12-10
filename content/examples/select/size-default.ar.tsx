import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectSizeDefaultExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Select
      onValueChange={outcome} // @outcome
      size="default"
      defaultValue="b"
    >
      <SelectTrigger aria-label="الدور" />
      <SelectContent>
        <SelectItem value="a">مشاهد</SelectItem>
        <SelectItem value="b">محرر</SelectItem>
      </SelectContent>
    </Select>
  );
}
