import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectStateLoadingExample() {
  return (
    <Select loading defaultValue="b">
      <SelectTrigger aria-label="الدور" />
      <SelectContent>
        <SelectItem value="a">مشاهد</SelectItem>
        <SelectItem value="b">محرر</SelectItem>
      </SelectContent>
    </Select>
  );
}
