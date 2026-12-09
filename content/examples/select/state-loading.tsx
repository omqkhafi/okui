import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectStateLoadingExample() {
  return (
    <Select loading defaultValue="b">
      <SelectTrigger aria-label="Role" />
      <SelectContent>
        <SelectItem value="a">Viewer</SelectItem>
        <SelectItem value="b">Editor</SelectItem>
      </SelectContent>
    </Select>
  );
}
