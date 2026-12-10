import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectVariantsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-3">
      {(["outline", "soft", "bare"] as const).map((variant) => (
        <Select
          onValueChange={outcome} // @outcome
          key={variant}
          variant={variant}
          defaultValue="editor"
        >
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
