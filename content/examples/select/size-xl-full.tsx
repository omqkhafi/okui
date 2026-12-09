import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectSizeXlFullExample() {
  return (
    <div className="w-full">
      <Select size="xl" fullWidth defaultValue="b">
        <SelectTrigger aria-label="Role" />
        <SelectContent>
          <SelectItem value="a">Viewer</SelectItem>
          <SelectItem value="b">Editor</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
