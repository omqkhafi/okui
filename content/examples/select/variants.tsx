import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectVariantsExample() {
  return (
    <div className="flex flex-col gap-3">
      {(["outline", "soft", "bare"] as const).map((variant) => (
        <Select key={variant} variant={variant} defaultValue="editor">
          <SelectTrigger aria-label="Role" />
          <SelectContent>
            <SelectItem value="viewer">Viewer</SelectItem>
            <SelectItem value="editor">Editor</SelectItem>
          </SelectContent>
        </Select>
      ))}
    </div>
  );
}
