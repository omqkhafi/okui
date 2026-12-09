import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectSizeSmFullExample() {
  return (
    <div className="w-full">
      <Select size="sm" fullWidth defaultValue="b">
        <SelectTrigger aria-label="الدور" />
        <SelectContent>
          <SelectItem value="a">مشاهد</SelectItem>
          <SelectItem value="b">محرر</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
