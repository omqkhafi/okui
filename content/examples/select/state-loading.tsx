import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectStateLoadingExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Select
      onValueChange={outcome} // @outcome
      loading
      defaultValue="b"
    >
      <SelectTrigger aria-label="Role" />
      <SelectContent>
        <SelectItem value="a">Viewer</SelectItem>
        <SelectItem value="b">Editor</SelectItem>
      </SelectContent>
    </Select>
  );
}
