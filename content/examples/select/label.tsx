import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/components/okui/select";

export default function SelectLabelExample() {
  return (
    <Select defaultValue="editor">
      <div className="flex flex-col gap-1.5">
        <SelectLabel>Role</SelectLabel>
        <SelectTrigger />
      </div>
      <SelectContent>
        <SelectItem value="viewer">Viewer</SelectItem>
        <SelectItem value="editor">Editor</SelectItem>
        <SelectItem value="admin">Admin</SelectItem>
      </SelectContent>
    </Select>
  );
}
