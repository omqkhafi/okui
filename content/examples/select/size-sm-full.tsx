import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectSizeSmFullExample() {
  return (
    <div className="w-full">
      <Select size="sm" fullWidth defaultValue="b">
        <SelectTrigger aria-label="Role" />
        <SelectContent>
          <SelectItem value="a">Viewer</SelectItem>
          <SelectItem value="b">Editor</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
