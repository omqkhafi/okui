import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectStateSuccessExample() {
  return (
    <Select success defaultValue="b">
      <SelectTrigger aria-label="الدور" />
      <SelectContent>
        <SelectItem value="a">مشاهد</SelectItem>
        <SelectItem value="b">محرر</SelectItem>
      </SelectContent>
    </Select>
  );
}
