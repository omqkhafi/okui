import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectSizeDefaultFullExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full">
      <Select
        onValueChange={outcome} // @outcome
        size="default"
        fullWidth
        defaultValue="b"
      >
        <SelectTrigger aria-label="الدور" />
        <SelectContent>
          <SelectItem value="a">مشاهد</SelectItem>
          <SelectItem value="b">محرر</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
