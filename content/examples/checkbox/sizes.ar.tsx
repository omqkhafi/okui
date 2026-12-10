import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CheckboxSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
          size="sm"
          defaultChecked
        />
        صغير
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 2")} // @outcome
          defaultChecked
        />
        افتراضي
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 3")} // @outcome
          size="lg"
          defaultChecked
        />
        كبير
      </Label>
    </div>
  );
}
