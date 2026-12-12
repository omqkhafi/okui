import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectLabelExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Select
      onValueChange={outcome} // @outcome
      defaultValue="editor"
    >
      <div className="flex flex-col gap-1.5">
        <SelectLabel>الدور</SelectLabel>
        <SelectTrigger />
      </div>
      <SelectContent>
        <SelectItem value="viewer">مشاهد</SelectItem>
        <SelectItem value="editor">محرر</SelectItem>
        <SelectItem value="admin">مدير</SelectItem>
      </SelectContent>
    </Select>
  );
}
