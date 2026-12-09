import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectSizeLgFullExample() {
  return (
    <div className="w-full">
      <Select size="lg" fullWidth defaultValue="b">
        <SelectTrigger aria-label="Role" />
        <SelectContent>
          <SelectItem value="a">Viewer</SelectItem>
          <SelectItem value="b">Editor</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
