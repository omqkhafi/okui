import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectVariantsExample() {
  return (
    <div className="flex flex-col gap-3">
      {(["outline", "soft", "bare"] as const).map((variant) => (
        <Select key={variant} variant={variant} defaultValue="editor">
          <SelectTrigger aria-label="الدور" />
          <SelectContent>
            <SelectItem value="viewer">مشاهد</SelectItem>
            <SelectItem value="editor">محرر</SelectItem>
          </SelectContent>
        </Select>
      ))}
    </div>
  );
}
