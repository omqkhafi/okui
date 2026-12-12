import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectSizeXsFullExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full">
      <Select
        onValueChange={outcome} // @outcome
        size="xs"
        fullWidth
        defaultValue="b"
      >
        <SelectTrigger aria-label="Role" />
        <SelectContent>
          <SelectItem value="a">Viewer</SelectItem>
          <SelectItem value="b">Editor</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
