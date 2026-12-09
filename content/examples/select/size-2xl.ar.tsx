import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectSize2xlExample() {
  return (
    <Select size="2xl" defaultValue="b">
      <SelectTrigger aria-label="الدور" />
      <SelectContent>
        <SelectItem value="a">مشاهد</SelectItem>
        <SelectItem value="b">محرر</SelectItem>
      </SelectContent>
    </Select>
  );
}
