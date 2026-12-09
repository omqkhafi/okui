import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectSizeLgFullExample() {
  return (
    <div className="w-full">
      <Select size="lg" fullWidth defaultValue="b">
        <SelectTrigger aria-label="الدور" />
        <SelectContent>
          <SelectItem value="a">مشاهد</SelectItem>
          <SelectItem value="b">محرر</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
